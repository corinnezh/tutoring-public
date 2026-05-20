import { FastifyInstance } from 'fastify';
import { authenticateUser, requireEmailVerified } from '../middleware/auth';
import { authService } from '../services/auth.service';

export async function userRoutes(fastify: FastifyInstance) {
  // Get current user profile (requires authentication)
  fastify.get(
    '/user/profile',
    { preHandler: [authenticateUser] },
    async (request, reply) => {
      try {
        const user = await authService.getUserById(request.user!.id);

        if (!user) {
          return reply.code(404).send({ error: 'User not found' });
        }

        return reply.send({
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            isEmailVerified: user.isEmailVerified,
            profileComplete: user.profileComplete,
            createdAt: user.createdAt
          }
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch profile' });
      }
    }
  );
}
