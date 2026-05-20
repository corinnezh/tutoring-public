// src/routes/admin/enrollments.ts
import { FastifyInstance } from 'fastify';
import { db } from '../../db';
import { classEnrollments, classes, subjects, users, terms } from '../../db/schema';
import { authenticateUser, requireRole } from '../../middleware/auth';
import { eq, and, sql } from 'drizzle-orm';
import { NotificationService } from '../../services/notification.service';
import { PaymentService } from '../../services/payment.service';

const paymentService = new PaymentService();

export async function adminEnrollmentRoutes(fastify: FastifyInstance) {
  
  // Get all pending enrollments across all classes
  fastify.get(
    '/admin/pending-enrollments',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const pendingEnrollments = await db
          .select({
            id: classEnrollments.id,
            studentId: classEnrollments.studentId,
            studentName: users.name,
            studentEmail: users.email,
            classId: classEnrollments.classId,
            subjectName: subjects.name,
            yearLevel: classes.yearLevel,
            dayOfWeek: classes.dayOfWeek,
            startTime: classes.startTime,
            isTrialActive: classEnrollments.isTrialActive,
            trialLessonsRemaining: classEnrollments.trialLessonsRemaining,
            enrolledAt: classEnrollments.enrolledAt,
          })
          .from(classEnrollments)
          .innerJoin(users, eq(classEnrollments.studentId, users.id))
          .innerJoin(classes, eq(classEnrollments.classId, classes.id))
          .innerJoin(subjects, eq(classes.subjectId, subjects.id))
          .where(eq(classEnrollments.enrollmentStatus, 'pending'));

        return reply.send({ pendingEnrollments });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch pending enrollments' });
      }
    }
  );

  // Enroll student in class (admin only)
  fastify.post(
    '/admin/classes/:id/enroll',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { id } = request.params as { id: string };
        const { studentId, isReturningStudent } = request.body as { 
          studentId: string;
          isReturningStudent?: boolean; // Flag to indicate if student has taken classes before
        };

        if (!studentId) {
          return reply.code(400).send({ error: 'Student ID is required' });
        }

        // Check if class exists and has capacity
        const classWithDetails = await db.query.classes.findFirst({
          where: eq(classes.id, id),
          with: {
            subject: true,
            term: true,
          }
        });

        if (!classWithDetails) {
          return reply.code(404).send({ error: 'Class not found' });
        }

        // Check current enrollment count
        const [enrollmentCount] = await db
          .select({ count: sql<number>`COUNT(*)::int` })
          .from(classEnrollments)
          .where(
            and(
              eq(classEnrollments.classId, id),
              eq(classEnrollments.enrollmentStatus, 'active')
            )
          );

        if (enrollmentCount.count >= classWithDetails.maxCapacity) {
          return reply.code(400).send({ error: 'Class is at full capacity' });
        }

        // Check if student is already enrolled
        const [existing] = await db
          .select()
          .from(classEnrollments)
          .where(
            and(
              eq(classEnrollments.classId, id),
              eq(classEnrollments.studentId, studentId),
              eq(classEnrollments.enrollmentStatus, 'active')
            )
          );

        if (existing) {
          return reply.code(400).send({ error: 'Student is already enrolled in this class' });
        }

        // Determine if student gets trial lessons
        // Check if student has any completed enrollments (past or current)
        const hasCompletedEnrollments = await db.query.classEnrollments.findFirst({
          where: and(
            eq(classEnrollments.studentId, studentId),
            sql`${classEnrollments.trialCompletedAt} IS NOT NULL`
          )
        });

        const isNewStudent = !hasCompletedEnrollments && !isReturningStudent;
        const shouldHaveTrial = isNewStudent;

        // Create enrollment with trial tracking
        const [enrollment] = await db
          .insert(classEnrollments)
          .values({
            classId: id,
            studentId,
            enrollmentStatus: 'active',
            isTrialActive: shouldHaveTrial,
            trialLessonsRemaining: shouldHaveTrial ? classWithDetails.subject.trialLessonsAllowed : 0,
            billingStartDate: shouldHaveTrial ? null : new Date(), // Start billing immediately for returning students
            trialCompletedAt: shouldHaveTrial ? null : new Date(), // Mark as already completed for returning students
          })
          .returning();

        // **GENERATE INVOICE IMMEDIATELY FOR RETURNING STUDENTS**
        if (!shouldHaveTrial) {
          try {
            fastify.log.info(`🔔 Generating invoice for returning student ${studentId} upon enrollment`);
            
            // Get or create billing cycle for this term
            const billingCycle = await db.query.billingCycles.findFirst({
              where: eq(terms.id, classWithDetails.termId),
            });

            if (billingCycle) {
              const invoice = await paymentService.generateInvoiceForStudent(
                studentId,
                billingCycle.id
              );

              if (invoice) {
                fastify.log.info(`✅ Invoice ${invoice.invoiceNumber} created for returning student`);
              }
            } else {
              fastify.log.warn(`⚠️ No billing cycle found for term ${classWithDetails.termId}`);
            }
          } catch (error) {
            fastify.log.error(error, '❌ Failed to generate invoice for returning student');
            // Don't fail enrollment if invoice generation fails
          }
        }

        return reply.code(201).send({
          message: shouldHaveTrial 
            ? 'Student enrolled successfully with trial period'
            : 'Returning student enrolled successfully - invoice sent',
          enrollment,
          hasTrialPeriod: shouldHaveTrial,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to enroll student' });
      }
    }
  );

  // Approve pending enrollment
  fastify.post(
    '/admin/classes/:id/enrollments/:enrollmentId/approve',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { id, enrollmentId } = request.params as { id: string; enrollmentId: string };

        // Check if class exists and has capacity
        const classWithDetails = await db.query.classes.findFirst({
          where: eq(classes.id, id),
          with: {
            subject: true,
            term: true,
          }
        });

        if (!classWithDetails) {
          return reply.code(404).send({ error: 'Class not found' });
        }

        // Check current enrollment count
        const [enrollmentCount] = await db
          .select({ count: sql<number>`COUNT(*)::int` })
          .from(classEnrollments)
          .where(
            and(
              eq(classEnrollments.classId, id),
              eq(classEnrollments.enrollmentStatus, 'active')
            )
          );

        if (enrollmentCount.count >= classWithDetails.maxCapacity) {
          return reply.code(400).send({ error: 'Class is at full capacity' });
        }

        // Get the enrollment to check student
        const pendingEnrollment = await db.query.classEnrollments.findFirst({
          where: eq(classEnrollments.id, enrollmentId)
        });

        if (!pendingEnrollment) {
          return reply.code(404).send({ error: 'Enrollment not found' });
        }

        // Check if returning student
        const hasCompletedEnrollments = await db.query.classEnrollments.findFirst({
          where: and(
            eq(classEnrollments.studentId, pendingEnrollment.studentId),
            sql`${classEnrollments.trialCompletedAt} IS NOT NULL`
          )
        });

        const isNewStudent = !hasCompletedEnrollments;
        const shouldHaveTrial = isNewStudent;

        // Approve the enrollment
        const [updated] = await db
          .update(classEnrollments)
          .set({
            enrollmentStatus: 'active',
            isTrialActive: shouldHaveTrial,
            trialLessonsRemaining: shouldHaveTrial ? classWithDetails.subject.trialLessonsAllowed : 0,
            billingStartDate: shouldHaveTrial ? null : new Date(),
            trialCompletedAt: shouldHaveTrial ? null : new Date(),
            updatedAt: new Date(),
          })
          .where(eq(classEnrollments.id, enrollmentId))
          .returning();

        if (!updated) {
          return reply.code(404).send({ error: 'Enrollment not found' });
        }

        // Send notification to student
        await NotificationService.createNotification({
          recipientId: updated.studentId,
          senderId: request.user!.id,
          type: 'enrollment_approved',
          title: 'Enrollment Approved!',
          message: shouldHaveTrial
            ? `Your enrollment request has been approved. You have ${classWithDetails.subject.trialLessonsAllowed} trial lessons. Welcome!`
            : `Your enrollment request has been approved. An invoice has been sent to your email.`,
          relatedClassId: id,
        });

        // **GENERATE INVOICE FOR RETURNING STUDENTS**
        if (!shouldHaveTrial) {
          try {
            const billingCycle = await db.query.billingCycles.findFirst({
              where: eq(terms.id, classWithDetails.termId),
            });

            if (billingCycle) {
              await paymentService.generateInvoiceForStudent(
                updated.studentId,
                billingCycle.id
              );
            }
          } catch (error) {
            fastify.log.error(error, 'Failed to generate invoice for returning student');
          }
        }

        return reply.send({
          message: 'Enrollment approved successfully',
          enrollment: updated,
          hasTrialPeriod: shouldHaveTrial,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to approve enrollment' });
      }
    }
  );

  // ... rest of the routes (reject, remove) remain the same
  // (keeping your existing reject and remove routes as-is)

  // Reject enrollment
  fastify.post(
    '/admin/classes/:id/enrollments/:enrollmentId/reject',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { enrollmentId } = request.params as { enrollmentId: string };

        const [enrollment] = await db
          .select()
          .from(classEnrollments)
          .where(eq(classEnrollments.id, enrollmentId));

        if (!enrollment) {
          return reply.code(404).send({ error: 'Enrollment not found' });
        }

        await db
          .delete(classEnrollments)
          .where(eq(classEnrollments.id, enrollmentId));

        await NotificationService.createNotification({
          recipientId: enrollment.studentId,
          senderId: request.user!.id,
          type: 'enrollment_rejected',
          title: 'Enrollment Request Not Approved',
          message: `Unfortunately, your enrollment request was not approved at this time.`,
          relatedClassId: enrollment.classId,
        });

        return reply.send({
          message: 'Enrollment rejected successfully',
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to reject enrollment' });
      }
    }
  );

  fastify.delete(
    '/admin/classes/:id/enrollments/:enrollmentId',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { enrollmentId } = request.params as { enrollmentId: string };

        const [updated] = await db
          .update(classEnrollments)
          .set({
            enrollmentStatus: 'dropped',
            droppedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(classEnrollments.id, enrollmentId))
          .returning();

        if (!updated) {
          return reply.code(404).send({ error: 'Enrollment not found' });
        }

        return reply.send({
          message: 'Student removed from class successfully',
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to remove student from class' });
      }
    }
  );
}