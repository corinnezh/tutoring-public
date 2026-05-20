// src/routes/admin/students.ts
import { FastifyInstance } from 'fastify';
import { db } from '../../db';
import { 
  users, 
  invoices, 
  invoiceLineItems,
  classEnrollments, 
  classes,
  subjects,
  terms 
} from '../../db/schema';
import { authenticateUser, requireRole } from '../../middleware/auth';
import { eq, desc, and, sql } from 'drizzle-orm';

export async function adminStudentRoutes(fastify: FastifyInstance) {
  
  // Get all students
  fastify.get(
    '/admin/students',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const students = await db
          .select({
            id: users.id,
            email: users.email,
            name: users.name,
          })
          .from(users)
          .where(eq(users.role, 'student'));

        return reply.send({ students });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch students' });
      }
    }
  );

  // Get specific student's payment history and enrollment info
  fastify.get(
    '/admin/students/:studentId/payments',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { studentId } = request.params as { studentId: string };

        // Get invoices with line items
        const payments = await db
          .select({
            invoice: invoices,
            term: {
              id: terms.id,
              name: terms.name,
            }
          })
          .from(invoices)
          .leftJoin(terms, eq(invoices.termId, terms.id))
          .where(eq(invoices.studentId, studentId))
          .orderBy(desc(invoices.createdAt));

        // Get line items for each invoice
        const paymentsWithDetails = await Promise.all(
          payments.map(async (payment) => {
            const lineItems = await db
              .select({
                lineItem: invoiceLineItems,
                subject: {
                  id: subjects.id,
                  name: subjects.name,
                },
                yearLevel: classes.yearLevel,
              })
              .from(invoiceLineItems)
              .leftJoin(classes, eq(invoiceLineItems.classId, classes.id))
              .leftJoin(subjects, eq(classes.subjectId, subjects.id))
              .where(eq(invoiceLineItems.invoiceId, payment.invoice.id));

            return {
              ...payment,
              lineItems,
            };
          })
        );

        // Get enrollments with trial status
        const enrollments = await db
          .select({
            enrollment: classEnrollments,
            subject: {
              id: subjects.id,
              name: subjects.name,
            },
            yearLevel: classes.yearLevel,
            class: {
              dayOfWeek: classes.dayOfWeek,
              startTime: classes.startTime,
            },
            term: {
              id: terms.id,
              name: terms.name,
            }
          })
          .from(classEnrollments)
          .leftJoin(classes, eq(classEnrollments.classId, classes.id))
          .leftJoin(subjects, eq(classes.subjectId, subjects.id))
          .leftJoin(terms, eq(classes.termId, terms.id))
          .where(eq(classEnrollments.studentId, studentId))
          .orderBy(desc(classEnrollments.enrolledAt));

        return reply.send({
          payments: paymentsWithDetails,
          enrollments,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch student payments' });
      }
    }
  );

  // Get student's trial status summary
  fastify.get(
    '/admin/students/:studentId/trials',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { studentId } = request.params as { studentId: string };

        const trials = await db
          .select({
            enrollmentId: classEnrollments.id,
            subjectName: subjects.name,
            yearLevel: classes.yearLevel,
            isTrialActive: classEnrollments.isTrialActive,
            trialLessonsRemaining: classEnrollments.trialLessonsRemaining,
            trialCompletedAt: classEnrollments.trialCompletedAt,
            billingStartDate: classEnrollments.billingStartDate,
            enrollmentStatus: classEnrollments.enrollmentStatus,
            termName: terms.name,
          })
          .from(classEnrollments)
          .leftJoin(classes, eq(classEnrollments.classId, classes.id))
          .leftJoin(subjects, eq(classes.subjectId, subjects.id))
          .leftJoin(terms, eq(classes.termId, terms.id))
          .where(eq(classEnrollments.studentId, studentId))
          .orderBy(desc(classEnrollments.enrolledAt));

        return reply.send({ trials });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch trial status' });
      }
    }
  );

  // Get student's billing summary
  fastify.get(
    '/admin/students/:studentId/billing-summary',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { studentId } = request.params as { studentId: string };

        const summary = await db
          .select({
            totalInvoiced: sql<number>`COALESCE(SUM(${invoices.total}), 0)`,
            totalPaid: sql<number>`COALESCE(SUM(CASE WHEN ${invoices.status} = 'paid' THEN ${invoices.total} ELSE 0 END), 0)`,
            totalOutstanding: sql<number>`COALESCE(SUM(CASE WHEN ${invoices.status} IN ('sent', 'overdue') THEN ${invoices.total} ELSE 0 END), 0)`,
            invoiceCount: sql<number>`COUNT(*)`,
            paidCount: sql<number>`COUNT(*) FILTER (WHERE ${invoices.status} = 'paid')`,
            overdueCount: sql<number>`COUNT(*) FILTER (WHERE ${invoices.status} = 'overdue')`,
          })
          .from(invoices)
          .where(eq(invoices.studentId, studentId));

        return reply.send({ summary: summary[0] });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch billing summary' });
      }
    }
  );
}