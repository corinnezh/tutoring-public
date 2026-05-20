// src/routes/admin/payments.ts
import { FastifyInstance } from 'fastify';
import { db } from '../../db';
import { 
  invoices, 
  invoiceLineItems,
  classEnrollments,
  users, 
  classes,
  subjects,
  terms 
} from '../../db/schema';
import { eq, desc, sql, and } from 'drizzle-orm';
import { authenticateUser, requireRole } from '../../middleware/auth';

export async function adminPaymentRoutes(fastify: FastifyInstance) {
  
  // Get all invoices with filters
  fastify.get(
    '/admin/invoices',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { status, termId } = request.query as { 
          status?: string; 
          termId?: string; 
        };

        let whereConditions = [];
        if (status) {
          whereConditions.push(eq(invoices.status, status as any));
        }
        if (termId) {
          whereConditions.push(eq(invoices.termId, termId));
        }

        const allInvoices = await db
          .select({
            invoice: invoices,
            student: {
              id: users.id,
              name: users.name,
              email: users.email,
            },
            term: {
              id: terms.id,
              name: terms.name,
            }
          })
          .from(invoices)
          .leftJoin(users, eq(invoices.studentId, users.id))
          .leftJoin(terms, eq(invoices.termId, terms.id))
          .where(whereConditions.length > 0 ? and(...whereConditions) : undefined)
          .orderBy(desc(invoices.createdAt));

        return reply.send({
          invoices: allInvoices,
          total: allInvoices.length,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch invoices' });
      }
    }
  );

  // Get invoice summary/statistics
  fastify.get(
    '/admin/invoices/summary',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const currentTerm = await db.query.terms.findFirst({
          where: eq(terms.isActive, true),
        });

        if (!currentTerm) {
          return reply.send({
            message: 'No active term',
            summary: null,
          });
        }

        const summary = await db
          .select({
            status: invoices.status,
            count: sql<number>`count(*)::int`,
            total: sql<number>`sum(${invoices.total})::int`,
          })
          .from(invoices)
          .where(eq(invoices.termId, currentTerm.id))
          .groupBy(invoices.status);

        const totalPaid = summary.find(s => s.status === 'paid')?.total || 0;
        const totalSent = summary.find(s => s.status === 'sent')?.total || 0;
        const totalOverdue = summary.find(s => s.status === 'overdue')?.total || 0;
        const paidCount = summary.find(s => s.status === 'paid')?.count || 0;
        const sentCount = summary.find(s => s.status === 'sent')?.count || 0;
        const overdueCount = summary.find(s => s.status === 'overdue')?.count || 0;

        return reply.send({
          currentTerm: {
            id: currentTerm.id,
            name: currentTerm.name,
          },
          summary: {
            totalRevenue: totalPaid,
            outstandingRevenue: totalSent + totalOverdue,
            paidInvoices: paidCount,
            sentInvoices: sentCount,
            overdueInvoices: overdueCount,
            totalInvoices: paidCount + sentCount + overdueCount,
          },
          breakdown: summary,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch invoice summary' });
      }
    }
  );

  // Get trial status for all students
  fastify.get(
    '/admin/enrollments/trial-status',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const currentTerm = await db.query.terms.findFirst({
          where: eq(terms.isActive, true),
        });

        if (!currentTerm) {
          return reply.send({
            message: 'No active term',
            enrollments: [],
          });
        }

        const enrollments = await db
          .select({
            enrollment: classEnrollments,
            student: {
              id: users.id,
              name: users.name,
              email: users.email,
            },
            subject: {
              id: subjects.id,
              name: subjects.name,
            },
            yearLevel: classes.yearLevel,
          })
          .from(classEnrollments)
          .innerJoin(users, eq(classEnrollments.studentId, users.id))
          .innerJoin(classes, eq(classEnrollments.classId, classes.id))
          .innerJoin(subjects, eq(classes.subjectId, subjects.id))
          .where(eq(classes.termId, currentTerm.id))
          .orderBy(desc(classEnrollments.enrolledAt));

        return reply.send({
          enrollments,
          currentTerm: {
            id: currentTerm.id,
            name: currentTerm.name,
          },
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch trial status' });
      }
    }
  );

  // Manually mark invoice as paid (in case of cash/bank transfer)
  fastify.patch(
    '/admin/invoices/:invoiceId/mark-paid',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { invoiceId } = request.params as { invoiceId: string };

        const [updated] = await db
          .update(invoices)
          .set({
            status: 'paid',
            paidAt: new Date(),
          })
          .where(eq(invoices.id, invoiceId))
          .returning();

        if (!updated) {
          return reply.code(404).send({ error: 'Invoice not found' });
        }

        return reply.send({
          message: 'Invoice marked as paid',
          invoice: updated,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to update invoice' });
      }
    }
  );

  // Get invoice details with line items
  fastify.get(
    '/admin/invoices/:invoiceId',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { invoiceId } = request.params as { invoiceId: string };

        const invoice = await db.query.invoices.findFirst({
          where: eq(invoices.id, invoiceId),
          with: {
            student: true,
            term: true,
            lineItems: {
              with: {
                class: {
                  with: { subject: true }
                }
              }
            }
          }
        });

        if (!invoice) {
          return reply.code(404).send({ error: 'Invoice not found' });
        }

        return reply.send({ invoice });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch invoice' });
      }
    }
  );
}