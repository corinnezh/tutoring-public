// src/routes/admin/invoice-management.ts
import { FastifyInstance } from 'fastify';
import { db } from '../../db';
import { 
  classEnrollments, 
  users, 
  classes, 
  subjects,
  terms, 
  invoices,
  billingCycles 
} from '../../db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { PaymentService } from '../../services/payment.service';
import { authenticateUser, requireRole } from '../../middleware/auth';

const paymentService = new PaymentService();

export async function adminInvoiceRoutes(fastify: FastifyInstance) {
  
  // Manually create invoice for a student for a specific billing cycle
  fastify.post(
    '/admin/invoices/create',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { studentId, billingCycleId } = request.body as {
          studentId: string;
          billingCycleId: string;
        };

        if (!studentId || !billingCycleId) {
          return reply.code(400).send({ error: 'Missing studentId or billingCycleId' });
        }

        // Verify billing cycle exists
        const cycle = await db.query.billingCycles.findFirst({
          where: eq(billingCycles.id, billingCycleId),
        });

        if (!cycle) {
          return reply.code(404).send({ error: 'Billing cycle not found' });
        }

        const invoice = await paymentService.generateInvoiceForStudent(
          studentId,
          billingCycleId
        );

        if (!invoice) {
          return reply.code(400).send({ 
            error: 'No billable sessions found for this student in this billing cycle' 
          });
        }

        return reply.send({
          message: 'Invoice created and sent successfully',
          invoice,
        });
      } catch (error: any) {
        fastify.log.error(error);
        return reply.code(500).send({ 
          error: 'Failed to create invoice',
          details: error.message 
        });
      }
    }
  );

  // Manually mark enrollment trial as complete
  fastify.post(
    '/admin/enrollments/:enrollmentId/complete-trial',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { enrollmentId } = request.params as { enrollmentId: string };

        const enrollment = await db.query.classEnrollments.findFirst({
          where: eq(classEnrollments.id, enrollmentId),
          with: {
            class: {
              with: { subject: true }
            }
          }
        });

        if (!enrollment) {
          return reply.code(404).send({ error: 'Enrollment not found' });
        }

        if (!enrollment.isTrialActive) {
          return reply.code(400).send({ error: 'Trial already complete' });
        }

        // Mark trial as complete
        await db
          .update(classEnrollments)
          .set({
            isTrialActive: false,
            trialLessonsRemaining: 0,
            trialCompletedAt: new Date(),
            billingStartDate: new Date(),
            enrollmentStatus: 'active',
            updatedAt: new Date(),
          })
          .where(eq(classEnrollments.id, enrollmentId));

        // Create display name: "Year 12 Chemistry"
        const className = `${enrollment.class.yearLevel} ${enrollment.class.subject.name}`;

        return reply.send({
          message: 'Trial marked as complete',
          enrollment: {
            id: enrollment.id,
            studentId: enrollment.studentId,
            className,
            billingStartDate: new Date(),
          }
        });
      } catch (error: any) {
        fastify.log.error(error);
        return reply.code(500).send({ 
          error: 'Failed to complete trial',
          details: error.message 
        });
      }
    }
  );

  // Get students who have completed trials but may need invoices
  fastify.get(
    '/admin/trials/completed',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const activeTerm = await db.query.terms.findFirst({
          where: eq(terms.isActive, true),
        });

        if (!activeTerm) {
          return reply.send({
            message: 'No active term',
            completedTrials: [],
          });
        }

        // Get all enrollments with completed trials in active term
        const completedTrials = await db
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
            class: {
              id: classes.id,
              dayOfWeek: classes.dayOfWeek,
              startTime: classes.startTime,
            }
          })
          .from(classEnrollments)
          .innerJoin(users, eq(classEnrollments.studentId, users.id))
          .innerJoin(classes, eq(classEnrollments.classId, classes.id))
          .innerJoin(subjects, eq(classes.subjectId, subjects.id))
          .where(
            and(
              eq(classes.termId, activeTerm.id),
              eq(classEnrollments.isTrialActive, false),
              eq(classEnrollments.enrollmentStatus, 'active')
            )
          );

        return reply.send({
          currentTerm: {
            id: activeTerm.id,
            name: activeTerm.name,
          },
          completedTrials,
          count: completedTrials.length,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch completed trials' });
      }
    }
  );

  // Get students still in trial period
  fastify.get(
    '/admin/trials/active',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const activeTerm = await db.query.terms.findFirst({
          where: eq(terms.isActive, true),
        });

        if (!activeTerm) {
          return reply.send({
            message: 'No active term',
            activeTrials: [],
          });
        }

        const activeTrials = await db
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
          .where(
            and(
              eq(classes.termId, activeTerm.id),
              eq(classEnrollments.isTrialActive, true)
            )
          );

        return reply.send({
          currentTerm: {
            id: activeTerm.id,
            name: activeTerm.name,
          },
          activeTrials,
          count: activeTrials.length,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch active trials' });
      }
    }
  );

  // Process all invoices for a billing cycle
  fastify.post(
    '/admin/billing-cycles/:cycleId/process',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { cycleId } = request.params as { cycleId: string };

        const cycle = await db.query.billingCycles.findFirst({
          where: eq(billingCycles.id, cycleId),
        });

        if (!cycle) {
          return reply.code(404).send({ error: 'Billing cycle not found' });
        }

        if (cycle.isProcessed) {
          return reply.code(400).send({ error: 'Billing cycle already processed' });
        }

        const generatedInvoices = await paymentService.processInvoicesForCycle(cycleId);

        return reply.send({
          message: 'Billing cycle processed successfully',
          cycleId,
          invoicesGenerated: generatedInvoices.length,
          invoices: generatedInvoices,
        });
      } catch (error: any) {
        fastify.log.error(error);
        return reply.code(500).send({ 
          error: 'Failed to process billing cycle',
          details: error.message 
        });
      }
    }
  );

  // Get all billing cycles for a term
  fastify.get(
    '/admin/terms/:termId/billing-cycles',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { termId } = request.params as { termId: string };

        const cycles = await db
          .select({
            cycle: billingCycles,
            invoiceCount: sql<number>`(
              SELECT COUNT(*)::int
              FROM ${invoices}
              WHERE ${invoices.billingCycleId} = ${billingCycles.id}
            )`,
            totalAmount: sql<number>`(
              SELECT COALESCE(SUM(${invoices.total}), 0)::int
              FROM ${invoices}
              WHERE ${invoices.billingCycleId} = ${billingCycles.id}
            )`,
          })
          .from(billingCycles)
          .where(eq(billingCycles.termId, termId));

        return reply.send({ cycles });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch billing cycles' });
      }
    }
  );

  // Get unprocessed billing cycles ready for invoicing
  fastify.get(
    '/admin/billing-cycles/pending',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const pendingCycles = await db
          .select({
            cycle: billingCycles,
            term: {
              id: terms.id,
              name: terms.name,
            }
          })
          .from(billingCycles)
          .innerJoin(terms, eq(billingCycles.termId, terms.id))
          .where(
            and(
              eq(billingCycles.isProcessed, false),
              sql`${billingCycles.invoiceGenerationDate} <= NOW()`
            )
          )
          .orderBy(billingCycles.invoiceGenerationDate);

        return reply.send({
          pendingCycles,
          count: pendingCycles.length,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch pending billing cycles' });
      }
    }
  );

  // Add these routes to src/routes/admin/invoice-management.ts

// Create billing cycle for a term
fastify.post(
  '/admin/terms/:termId/billing-cycles',
  { preHandler: [authenticateUser, requireRole(['admin'])] },
  async (request, reply) => {
    try {
      const { termId } = request.params as { termId: string };
      const { invoiceGenerationDate, paymentDueDate } = request.body as {
        invoiceGenerationDate: string; // ISO date string
        paymentDueDate: string; // ISO date string
      };

      if (!invoiceGenerationDate || !paymentDueDate) {
        return reply.code(400).send({ 
          error: 'Missing required fields: invoiceGenerationDate and paymentDueDate' 
        });
      }

      // Verify term exists
      const term = await db.query.terms.findFirst({
        where: eq(terms.id, termId),
      });

      if (!term) {
        return reply.code(404).send({ error: 'Term not found' });
      }

      // Check if billing cycle already exists for this term
      const existing = await db.query.billingCycles.findFirst({
        where: eq(billingCycles.termId, termId),
      });

      if (existing) {
        return reply.code(400).send({ 
          error: 'Billing cycle already exists for this term',
          existingCycle: existing
        });
      }

      // Create billing cycle
      const [cycle] = await db
        .insert(billingCycles)
        .values({
          termId,
          invoiceGenerationDate: new Date(invoiceGenerationDate),
          paymentDueDate: new Date(paymentDueDate),
          isProcessed: false,
        })
        .returning();

      return reply.code(201).send({
        message: 'Billing cycle created successfully',
        cycle,
      });
    } catch (error: any) {
      fastify.log.error(error);
      return reply.code(500).send({ 
        error: 'Failed to create billing cycle',
        details: error.message 
      });
    }
  }
);

// Update billing cycle
fastify.patch(
  '/admin/billing-cycles/:cycleId',
  { preHandler: [authenticateUser, requireRole(['admin'])] },
  async (request, reply) => {
    try {
      const { cycleId } = request.params as { cycleId: string };
      const { invoiceGenerationDate, paymentDueDate } = request.body as {
        invoiceGenerationDate?: string;
        paymentDueDate?: string;
      };

      const cycle = await db.query.billingCycles.findFirst({
        where: eq(billingCycles.id, cycleId),
      });

      if (!cycle) {
        return reply.code(404).send({ error: 'Billing cycle not found' });
      }

      if (cycle.isProcessed) {
        return reply.code(400).send({ 
          error: 'Cannot update a billing cycle that has already been processed' 
        });
      }

      const [updated] = await db
        .update(billingCycles)
        .set({
          ...(invoiceGenerationDate && { 
            invoiceGenerationDate: new Date(invoiceGenerationDate) 
          }),
          ...(paymentDueDate && { 
            paymentDueDate: new Date(paymentDueDate) 
          }),
          updatedAt: new Date(),
        })
        .where(eq(billingCycles.id, cycleId))
        .returning();

      return reply.send({
        message: 'Billing cycle updated successfully',
        cycle: updated,
      });
    } catch (error: any) {
      fastify.log.error(error);
      return reply.code(500).send({ 
        error: 'Failed to update billing cycle',
        details: error.message 
      });
    }
  }
);

// Delete billing cycle (only if not processed)
fastify.delete(
  '/admin/billing-cycles/:cycleId',
  { preHandler: [authenticateUser, requireRole(['admin'])] },
  async (request, reply) => {
    try {
      const { cycleId } = request.params as { cycleId: string };

      const cycle = await db.query.billingCycles.findFirst({
        where: eq(billingCycles.id, cycleId),
      });

      if (!cycle) {
        return reply.code(404).send({ error: 'Billing cycle not found' });
      }

      if (cycle.isProcessed) {
        return reply.code(400).send({ 
          error: 'Cannot delete a billing cycle that has been processed' 
        });
      }

      // Check if any invoices are linked to this cycle
      const [invoiceCount] = await db
        .select({ count: sql<number>`COUNT(*)::int` })
        .from(invoices)
        .where(eq(invoices.billingCycleId, cycleId));

      if (invoiceCount.count > 0) {
        return reply.code(400).send({ 
          error: 'Cannot delete billing cycle with existing invoices',
          invoiceCount: invoiceCount.count
        });
      }

      await db
        .delete(billingCycles)
        .where(eq(billingCycles.id, cycleId));

      return reply.send({
        message: 'Billing cycle deleted successfully',
      });
    } catch (error: any) {
      fastify.log.error(error);
      return reply.code(500).send({ 
        error: 'Failed to delete billing cycle',
        details: error.message 
      });
    }
  }
);

// Get billing cycle by ID with details
fastify.get(
  '/admin/billing-cycles/:cycleId',
  { preHandler: [authenticateUser, requireRole(['admin'])] },
  async (request, reply) => {
    try {
      const { cycleId } = request.params as { cycleId: string };

      const cycle = await db.query.billingCycles.findFirst({
        where: eq(billingCycles.id, cycleId),
        with: {
          term: true,
          invoices: {
            with: {
              student: {
                columns: {
                  id: true,
                  name: true,
                  email: true,
                }
              }
            }
          }
        }
      });

      if (!cycle) {
        return reply.code(404).send({ error: 'Billing cycle not found' });
      }

      // Calculate statistics
      const totalInvoices = cycle.invoices.length;
      const paidInvoices = cycle.invoices.filter(inv => inv.status === 'paid').length;
      const totalRevenue = cycle.invoices
        .filter(inv => inv.status === 'paid')
        .reduce((sum, inv) => sum + inv.total, 0);
      const outstandingRevenue = cycle.invoices
        .filter(inv => inv.status !== 'paid')
        .reduce((sum, inv) => sum + inv.total, 0);

      return reply.send({
        cycle,
        statistics: {
          totalInvoices,
          paidInvoices,
          totalRevenue,
          outstandingRevenue,
        }
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to fetch billing cycle' });
    }
  }
);

// Get all billing cycles
fastify.get(
  '/admin/billing-cycles',
  { preHandler: [authenticateUser, requireRole(['admin'])] },
  async (request, reply) => {
    try {
      const cycles = await db
        .select({
          cycle: billingCycles,
          term: {
            id: terms.id,
            name: terms.name,
            startDate: terms.startDate,
            endDate: terms.endDate,
            isActive: terms.isActive,
          },
          invoiceCount: sql<number>`(
            SELECT COUNT(*)::int
            FROM ${invoices}
            WHERE ${invoices.billingCycleId} = ${billingCycles.id}
          )`,
          totalAmount: sql<number>`(
            SELECT COALESCE(SUM(${invoices.total}), 0)::int
            FROM ${invoices}
            WHERE ${invoices.billingCycleId} = ${billingCycles.id}
          )`,
          paidAmount: sql<number>`(
            SELECT COALESCE(SUM(${invoices.total}), 0)::int
            FROM ${invoices}
            WHERE ${invoices.billingCycleId} = ${billingCycles.id}
            AND ${invoices.status} = 'paid'
          )`,
        })
        .from(billingCycles)
        .leftJoin(terms, eq(billingCycles.termId, terms.id))
        .orderBy(billingCycles.invoiceGenerationDate);

      return reply.send({ 
        cycles,
        count: cycles.length 
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to fetch billing cycles' });
    }
  }
);

// Auto-create billing cycle for active terms (convenience endpoint)
fastify.post(
  '/admin/billing-cycles/auto-setup',
  { preHandler: [authenticateUser, requireRole(['admin'])] },
  async (request, reply) => {
    try {
      // Get all active terms without billing cycles
      const activeTerms = await db.query.terms.findMany({
        where: eq(terms.isActive, true),
      });

      if (activeTerms.length === 0) {
        return reply.code(404).send({ 
          error: 'No active terms found',
          message: 'Please create and activate a term first'
        });
      }

      const results = {
        created: [] as any[],
        existing: [] as any[],
        failed: [] as any[],
      };

      for (const term of activeTerms) {
        try {
          // Check if billing cycle already exists
          const existingCycle = await db.query.billingCycles.findFirst({
            where: eq(billingCycles.termId, term.id),
          });

          if (existingCycle) {
            results.existing.push({
              termId: term.id,
              termName: term.name,
              cycle: existingCycle,
            });
            continue;
          }

          // Calculate billing dates
          // Invoice generation: 7 days after term start (or now if term already started)
          const now = new Date();
          const termStart = new Date(term.startDate);
          const invoiceDate = new Date(Math.max(now.getTime(), termStart.getTime()));
          invoiceDate.setDate(invoiceDate.getDate() + 7);

          // Payment due: 14 days after invoice generation
          const dueDate = new Date(invoiceDate);
          dueDate.setDate(dueDate.getDate() + 14);

          // Create billing cycle
          const [cycle] = await db
            .insert(billingCycles)
            .values({
              termId: term.id,
              invoiceGenerationDate: invoiceDate,
              paymentDueDate: dueDate,
              isProcessed: false,
            })
            .returning();

          results.created.push({
            termId: term.id,
            termName: term.name,
            cycle,
          });
        } catch (error: any) {
          results.failed.push({
            termId: term.id,
            termName: term.name,
            error: error.message,
          });
        }
      }

      return reply.send({
        message: 'Billing cycle auto-setup completed',
        summary: {
          created: results.created.length,
          existing: results.existing.length,
          failed: results.failed.length,
        },
        results,
      });
    } catch (error: any) {
      fastify.log.error(error);
      return reply.code(500).send({ 
        error: 'Failed to auto-setup billing cycles',
        details: error.message 
      });
    }
  }
);
}