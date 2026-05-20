import { FastifyRequest, FastifyReply } from 'fastify';
import { verifyToken, generateToken } from '../utils/jwt';
import { db } from '../db';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';

// Extend Fastify request type to include user
declare module 'fastify' {
  interface FastifyRequest {
    user?: {
      id: string; // Changed from number to string (uuid)
      email: string;
      role: string;
      tutorStatus?: string | null;
    };
  }
}

export async function authenticateUser(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.code(401).send({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);

    // Fetch fresh user data
    const user = await db.query.users.findFirst({
      where: eq(users.id, payload.userId)
    });

    if (!user) {
      return reply.code(401).send({ error: 'User not found' });
    }

    // Attach user to request
    request.user = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    // Issue a refreshed token to extend the session (sliding session)
    const newToken = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    });
    reply.header('X-Refreshed-Token', newToken);
  } catch (error) {
    return reply.code(401).send({ error: 'Invalid token' });
  }
}

export function requireRole(allowedRoles: string[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.user) {
      return reply.code(401).send({ error: 'Not authenticated' });
    }

    if (!allowedRoles.includes(request.user.role)) {
      return reply.code(403).send({ error: 'Insufficient permissions' });
    }
  };
}

export function requireActiveTutor() {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.user) {
      return reply.code(401).send({ error: 'Not authenticated' });
    }

    if (request.user.role !== 'tutor') {
      return reply.code(403).send({ error: 'Tutor access required' });
    }

    if (request.user.tutorStatus !== 'active') {
      return reply.code(403).send({ 
        error: 'Tutor account pending approval',
        tutorStatus: request.user.tutorStatus
      });
    }
  };
}

export function requireEmailVerified() {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.user) {
      return reply.code(401).send({ error: 'Not authenticated' });
    }

    // Fetch full user to check email verification
    const user = await db.query.users.findFirst({
      where: eq(users.id, request.user.id)
    });

    if (!user?.isEmailVerified) {
      return reply.code(403).send({ 
        error: 'Email verification required' 
      });
    }
  };
}