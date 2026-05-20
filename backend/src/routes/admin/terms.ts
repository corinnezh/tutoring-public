// src/routes/admin/terms.ts
import { FastifyInstance } from 'fastify';
import { db } from '../../db';
import { terms } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { authenticateUser, requireRole } from '../../middleware/auth';

export async function adminTermRoutes(fastify: FastifyInstance) {
  
  // Get all terms
  fastify.get(
    '/admin/terms',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const allTerms = await db.query.terms.findMany({
          orderBy: (terms, { desc }) => [desc(terms.startDate)],
        });

        return reply.send({ terms: allTerms });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch terms' });
      }
    }
  );

  // Get active term
  fastify.get(
    '/admin/terms/active',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const activeTerm = await db.query.terms.findFirst({
          where: eq(terms.isActive, true),
        });

        if (!activeTerm) {
          return reply.code(404).send({ error: 'No active term found' });
        }

        return reply.send({ term: activeTerm });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch active term' });
      }
    }
  );

  // Create term
  fastify.post(
    '/admin/terms',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { name, startDate, endDate, isActive } = request.body as {
          name: string;
          startDate: string;
          endDate: string;
          isActive?: boolean;
        };

        // If setting this term as active, deactivate all others
        if (isActive) {
          await db
            .update(terms)
            .set({ isActive: false });
        }

        const [term] = await db.insert(terms).values({
          name,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          isActive: isActive || false,
        }).returning();

        return reply.send({
          message: 'Term created successfully',
          term,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to create term' });
      }
    }
  );

  // Update term
  fastify.patch(
    '/admin/terms/:termId',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { termId } = request.params as { termId: string };
        const { name, startDate, endDate, isActive } = request.body as {
          name?: string;
          startDate?: string;
          endDate?: string;
          isActive?: boolean;
        };

        const updates: any = { updatedAt: new Date() };
        if (name) updates.name = name;
        if (startDate) updates.startDate = new Date(startDate);
        if (endDate) updates.endDate = new Date(endDate);
        if (typeof isActive !== 'undefined') {
          updates.isActive = isActive;
          // If activating this term, deactivate others
          if (isActive) {
            await db.update(terms).set({ isActive: false });
          }
        }

        const [updated] = await db
          .update(terms)
          .set(updates)
          .where(eq(terms.id, termId))
          .returning();

        if (!updated) {
          return reply.code(404).send({ error: 'Term not found' });
        }

        return reply.send({
          message: 'Term updated successfully',
          term: updated,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to update term' });
      }
    }
  );

  // Set active term
  fastify.patch(
    '/admin/terms/:termId/activate',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { termId } = request.params as { termId: string };

        // Deactivate all terms
        await db.update(terms).set({ isActive: false });

        // Activate selected term
        const [updated] = await db
          .update(terms)
          .set({ isActive: true, updatedAt: new Date() })
          .where(eq(terms.id, termId))
          .returning();

        if (!updated) {
          return reply.code(404).send({ error: 'Term not found' });
        }

        return reply.send({
          message: 'Term activated successfully',
          term: updated,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to activate term' });
      }
    }
  );

  // Delete term
  fastify.delete(
    '/admin/terms/:termId',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { termId } = request.params as { termId: string };

        const [deleted] = await db
          .delete(terms)
          .where(eq(terms.id, termId))
          .returning();

        if (!deleted) {
          return reply.code(404).send({ error: 'Term not found' });
        }

        return reply.send({
          message: 'Term deleted successfully',
          term: deleted,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to delete term' });
      }
    }
  );
}
