import { FastifyInstance } from 'fastify';
import { db } from '../db';
import { tutors, users } from '../db/schema';
import { createTutorSchema, updateTutorSchema } from '../schemas';
import { eq, and } from 'drizzle-orm';

export async function tutorRoutes(fastify: FastifyInstance) {
  fastify.get('/tutors', async (request, reply) => {
    try {
      const allTutors = await db
        .select({
          id: tutors.id,
          name: users.name,
          email: users.email,
          bio: tutors.bio,
          subjects: tutors.subjects,
          hourlyRate: tutors.hourlyRate,
          availability: tutors.availability,
          isActive: tutors.isActive,
        })
        .from(tutors)
        .innerJoin(users, eq(tutors.userId, users.id))
        .where(eq(tutors.isActive, true));

      // Parse JSON strings back to arrays/objects
      const parsedTutors = allTutors.map(tutor => ({
        ...tutor,
        subjects: JSON.parse(tutor.subjects as string),
        availability: tutor.availability ? JSON.parse(tutor.availability as string) : null,
      }));

      return { tutors: parsedTutors };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch tutors' });
    }
  });

  // Get tutor by ID
  fastify.get<{ Params: { id: string } }>('/tutors/:id', async (request, reply) => {
    try {
      const tutorId = request.params.id; // UUID is already a string

      const [tutor] = await db
        .select({
          id: tutors.id,
          name: users.name,
          email: users.email,
          bio: tutors.bio,
          subjects: tutors.subjects,
          hourlyRate: tutors.hourlyRate,
          availability: tutors.availability,
          isActive: tutors.isActive,
        })
        .from(tutors)
        .innerJoin(users, eq(tutors.userId, users.id))
        .where(eq(tutors.id, tutorId));

      if (!tutor) {
        return reply.status(404).send({ error: 'Tutor not found' });
      }

      const parsedTutor = {
        ...tutor,
        subjects: JSON.parse(tutor.subjects as string),
        availability: tutor.availability ? JSON.parse(tutor.availability as string) : null,
      };

      return { tutor: parsedTutor };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to fetch tutor' });
    }
  });

  // Create new tutor
  fastify.post('/tutors', async (request, reply) => {
    try {
      const validatedData = createTutorSchema.parse(request.body);

      // Convert arrays/objects to JSON strings for storage
      const [newTutor] = await db
        .insert(tutors)
        .values({
          userId: validatedData.userId, // UUID string
          bio: validatedData.bio,
          subjects: JSON.stringify(validatedData.subjects),
          hourlyRate: validatedData.hourlyRate.toString(),
          availability: validatedData.availability ? JSON.stringify(validatedData.availability) : null,
        })
        .returning();

      return reply.status(201).send({ tutor: newTutor });
    } catch (error) {
      fastify.log.error(error);
      if (error instanceof Error && error.name === 'ZodError') {
        return reply.status(400).send({ error: 'Invalid input', details: error });
      }
      return reply.status(500).send({ error: 'Failed to create tutor' });
    }
  });

  // Update tutor
  fastify.patch<{ Params: { id: string } }>('/tutors/:id', async (request, reply) => {
    try {
      const tutorId = request.params.id; // UUID is already a string

      const validatedData = updateTutorSchema.parse(request.body);

      // Build update object
      const updateData: any = {};
      if (validatedData.bio !== undefined) updateData.bio = validatedData.bio;
      if (validatedData.subjects !== undefined) updateData.subjects = JSON.stringify(validatedData.subjects);
      if (validatedData.hourlyRate !== undefined) updateData.hourlyRate = validatedData.hourlyRate.toString();
      if (validatedData.availability !== undefined) {
        updateData.availability = validatedData.availability ? JSON.stringify(validatedData.availability) : null;
      }

      const [updatedTutor] = await db
        .update(tutors)
        .set({ ...updateData, updatedAt: new Date() })
        .where(eq(tutors.id, tutorId))
        .returning();

      if (!updatedTutor) {
        return reply.status(404).send({ error: 'Tutor not found' });
      }

      return { tutor: updatedTutor };
    } catch (error) {
      fastify.log.error(error);
      if (error instanceof Error && error.name === 'ZodError') {
        return reply.status(400).send({ error: 'Invalid input', details: error });
      }
      return reply.status(500).send({ error: 'Failed to update tutor' });
    }
  });

  // Delete/deactivate tutor
  fastify.delete<{ Params: { id: string } }>('/tutors/:id', async (request, reply) => {
    try {
      const tutorId = request.params.id; // UUID is already a string

      // Soft delete by setting isActive to false
      const [deactivatedTutor] = await db
        .update(tutors)
        .set({ isActive: false, updatedAt: new Date() })
        .where(eq(tutors.id, tutorId))
        .returning();

      if (!deactivatedTutor) {
        return reply.status(404).send({ error: 'Tutor not found' });
      }

      return { message: 'Tutor deactivated successfully' };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Failed to deactivate tutor' });
    }
  });
}