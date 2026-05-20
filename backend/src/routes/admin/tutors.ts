// src/routes/admin/tutors.ts
import { FastifyInstance } from 'fastify';
import { db } from '../../db';
import { users, tutors } from '../../db/schema';
import { authenticateUser, requireRole } from '../../middleware/auth';
import { eq, and, sql } from 'drizzle-orm';

export async function adminTutorRoutes(fastify: FastifyInstance) {
  
  // Get all pending tutors
  fastify.get(
    '/admin/tutors/pending',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const pendingTutors = await db
          .select({
            id: users.id,
            email: users.email,
            name: users.name,
            role: users.role,
            tutorStatus: users.tutorStatus,
            createdAt: users.createdAt,
          })
          .from(users)
          .where(eq(users.tutorStatus, 'pending'));

        return reply.send({ tutors: pendingTutors });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch pending tutors' });
      }
    }
  );

  // Get all tutors (with filter options)
  fastify.get(
    '/admin/tutors',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { status } = request.query as { status?: string };

        let query = db
          .select({
            id: users.id,
            email: users.email,
            name: users.name,
            role: users.role,
            tutorStatus: users.tutorStatus,
            isEmailVerified: users.isEmailVerified,
            createdAt: users.createdAt,
          })
          .from(users)
          .where(eq(users.role, 'tutor'));

        const allTutors = await query;

        // Filter by status if provided
        const filteredTutors = status
          ? allTutors.filter((t) => t.tutorStatus === status)
          : allTutors;

        return reply.send({ tutors: filteredTutors });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch tutors' });
      }
    }
  );

  // Get all active tutors for assignment
// In your backend route
fastify.get(
  '/admin/tutors/active',
  { preHandler: [authenticateUser, requireRole(['admin'])] },
  async (request, reply) => {
    try {
      const activeTutors = await db
        .select({
          id: tutors.id,
          userId: tutors.userId,
          email: users.email,
          name: users.name,
        })
        .from(tutors)
        .innerJoin(users, eq(tutors.userId, users.id))
        .where(
          and(
            eq(tutors.isActive, true),
            eq(users.tutorStatus, 'active')
          )
        );

      return reply.send({ activeTutors });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to fetch active tutors' });
    }
  }
);

  // Approve tutor
  fastify.post(
  '/admin/tutors/:id/approve',
  { preHandler: [authenticateUser, requireRole(['admin'])] },
  async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const adminId = request.user!.id;

      // Start a transaction
      const result = await db.transaction(async (tx) => {
        // Update user status
        const [updatedUser] = await tx
          .update(users)
          .set({
            tutorStatus: 'active',
            reviewedBy: adminId,
            reviewedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(users.id, id))
          .returning();

        if (!updatedUser) {
          throw new Error('Tutor not found');
        }

        // Check if tutor profile exists
        const [existingTutor] = await tx
          .select()
          .from(tutors)
          .where(eq(tutors.userId, id));

        let tutorProfile;
        if (!existingTutor) {
          // Create tutor profile
          [tutorProfile] = await tx.insert(tutors).values({
            userId: id,
            bio: 'Tutor profile pending completion',
            subjects: '[]',
            hourlyRate: '0',
            availability: null,
          }).returning();
        } else {
          tutorProfile = existingTutor;
        }

        return { user: updatedUser, tutor: tutorProfile };
      });

      return reply.send({
        message: 'Tutor approved successfully',
        tutor: result.user,
        tutorProfile: result.tutor,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to approve tutor' });
    }
  }
);

  // Reject tutor
  fastify.post(
    '/admin/tutors/:id/reject',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { id } = request.params as { id: string };
        const adminId = request.user!.id;

        const [updatedUser] = await db
          .update(users)
          .set({
            tutorStatus: 'rejected',
            reviewedBy: adminId,
            reviewedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(users.id, id))
          .returning();

        if (!updatedUser) {
          return reply.code(404).send({ error: 'Tutor not found' });
        }

        return reply.send({
          message: 'Tutor rejected',
          tutor: updatedUser,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to reject tutor' });
      }
    }
  );

  // Update tutor
  fastify.patch(
    '/admin/tutors/:id',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { id } = request.params as { id: string };
        const { name, email, isEmailVerified, tutorStatus } = request.body as {
          name?: string;
          email?: string;
          isEmailVerified?: boolean;
          tutorStatus?: 'pending' | 'active' | 'rejected' | 'suspended';
        };

        const updateData: any = { updatedAt: new Date() };
        if (name !== undefined) updateData.name = name;
        if (email !== undefined) updateData.email = email;
        if (isEmailVerified !== undefined) updateData.isEmailVerified = isEmailVerified;
        if (tutorStatus !== undefined) updateData.tutorStatus = tutorStatus;

        const [updatedUser] = await db
          .update(users)
          .set(updateData)
          .where(eq(users.id, id))
          .returning();

        if (!updatedUser) {
          return reply.code(404).send({ error: 'Tutor not found' });
        }

        return reply.send({ tutor: updatedUser });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to update tutor' });
      }
    }
  );

  // Fix missing tutor profiles (run this once to fix the issue)
  fastify.post(
    '/admin/tutors/fix-profiles',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        // Find all active tutors without profiles
        const activeTutorsWithoutProfiles = await db
          .select({
            id: users.id,
            name: users.name,
            email: users.email,
          })
          .from(users)
          .leftJoin(tutors, eq(users.id, tutors.userId))
          .where(
            and(
              eq(users.role, 'tutor'),
              eq(users.tutorStatus, 'active'),
              sql`${tutors.id} IS NULL`
            )
          );

        // Create profiles for them
        const created = [];
        for (const user of activeTutorsWithoutProfiles) {
          const [newProfile] = await db.insert(tutors).values({
            userId: user.id,
            bio: 'Tutor profile pending completion',
            subjects: '[]',
            hourlyRate: '0',
            availability: null,
          }).returning();
          created.push({ userId: user.id, name: user.name, tutorId: newProfile.id });
        }

        return reply.send({
          message: `Fixed ${created.length} tutor profiles`,
          created,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fix tutor profiles' });
      }
    }
  );
}
