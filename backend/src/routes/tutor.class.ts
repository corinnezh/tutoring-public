// src/routes/tutor/classes.ts
import { FastifyInstance } from 'fastify';
import { db } from '../db';
import { 
  classSessions, 
  classEnrollments, 
  users, 
  tutors, 
  sessionAttendance,
  terms,
  classes,
  subjects
} from '../db/schema';
import { authenticateUser, requireRole } from '../middleware/auth';
import { eq, and, sql } from 'drizzle-orm';
import { PaymentService } from '../services/payment.service';

const paymentService = new PaymentService();

export async function tutorClassRoutes(fastify: FastifyInstance) {
  // Get tutor's assigned classes
  fastify.get(
    '/tutor/classes',
    { preHandler: [authenticateUser, requireRole(['tutor'])] },
    async (request, reply) => {
      try {
        const userId = request.user!.id;

        // Get tutor ID from user ID
        const [tutor] = await db
          .select()
          .from(tutors)
          .where(eq(tutors.userId, userId));

        if (!tutor) {
          return reply.code(404).send({ error: 'Tutor profile not found' });
        }

        const assignedClasses = await db
          .select({
            class: classes,
            subject: {
              id: subjects.id,
              name: subjects.name,
            },
            term: {
              id: terms.id,
              name: terms.name,
              startDate: terms.startDate,
              endDate: terms.endDate,
            }
          })
          .from(classes)
          .innerJoin(subjects, eq(classes.subjectId, subjects.id))
          .leftJoin(terms, eq(classes.termId, terms.id))
          .where(eq(classes.tutorId, tutor.id));

        // Get enrollment counts for each class
        const classesWithEnrollment = await Promise.all(
          assignedClasses.map(async (item) => {
            const enrollmentCount = await db
              .select({ count: sql<number>`count(*)::int` })
              .from(classEnrollments)
              .where(
                and(
                  eq(classEnrollments.classId, item.class.id),
                  eq(classEnrollments.enrollmentStatus, 'active')
                )
              );

            return {
              ...item,
              enrollmentCount: enrollmentCount[0]?.count || 0,
            };
          })
        );

        return reply.send({ classes: classesWithEnrollment });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch assigned classes' });
      }
    }
  );

  // Get class details (for assigned tutor)
  fastify.get(
    '/tutor/classes/:id',
    { preHandler: [authenticateUser, requireRole(['tutor'])] },
    async (request, reply) => {
      try {
        const { id } = request.params as { id: string };
        const userId = request.user!.id;

        // Get tutor ID
        const [tutor] = await db
          .select()
          .from(tutors)
          .where(eq(tutors.userId, userId));

        if (!tutor) {
          return reply.code(404).send({ error: 'Tutor profile not found' });
        }

        // Verify tutor is assigned to this class
        const classDetails = await db.query.classes.findFirst({
          where: eq(classes.id, id),
          with: {
            subject: true,
            term: true
          }
        });

        if (!classDetails) {
          return reply.code(404).send({ error: 'Class not found' });
        }

        if (classDetails.tutorId !== tutor.id) {
          return reply.code(403).send({ error: 'Not assigned to this class' });
        }

        // Get sessions
        const sessions = await db
          .select()
          .from(classSessions)
          .where(eq(classSessions.classId, id))
          .orderBy(classSessions.scheduledAt);

        // Get enrolled students with trial status
        const enrolledStudents = await db
          .select({
            enrollmentId: classEnrollments.id,
            studentId: classEnrollments.studentId,
            name: users.name,
            email: users.email,
            isTrialActive: classEnrollments.isTrialActive,
            trialLessonsRemaining: classEnrollments.trialLessonsRemaining,
            billingStartDate: classEnrollments.billingStartDate,
            enrolledAt: classEnrollments.enrolledAt,
          })
          .from(classEnrollments)
          .innerJoin(users, eq(classEnrollments.studentId, users.id))
          .where(
            and(
              eq(classEnrollments.classId, id),
              eq(classEnrollments.enrollmentStatus, 'active')
            )
          );

        // Get pending students
        const pendingStudents = await db
          .select({
            enrollmentId: classEnrollments.id,
            studentId: classEnrollments.studentId,
            name: users.name,
            email: users.email,
            trialLessonsRemaining: classEnrollments.trialLessonsRemaining,
            enrolledAt: classEnrollments.enrolledAt,
          })
          .from(classEnrollments)
          .innerJoin(users, eq(classEnrollments.studentId, users.id))
          .where(
            and(
              eq(classEnrollments.classId, id),
              eq(classEnrollments.enrollmentStatus, 'pending')
            )
          );

        return reply.send({
          class: classDetails,
          sessions,
          enrolledStudents,
          pendingStudents,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch class details' });
      }
    }
  );

  // Add notes to a session
  fastify.patch(
    '/tutor/sessions/:id/notes',
    { preHandler: [authenticateUser, requireRole(['tutor'])] },
    async (request, reply) => {
      try {
        const { id } = request.params as { id: string };
        const { notes } = request.body as { notes: string };
        const userId = request.user!.id;

        // Get tutor ID
        const [tutor] = await db
          .select()
          .from(tutors)
          .where(eq(tutors.userId, userId));

        if (!tutor) {
          return reply.code(404).send({ error: 'Tutor profile not found' });
        }

        // Get session and verify tutor owns the class
        const [session] = await db
          .select({
            sessionId: classSessions.id,
            classId: classSessions.classId,
            tutorId: classes.tutorId,
          })
          .from(classSessions)
          .innerJoin(classes, eq(classSessions.classId, classes.id))
          .where(eq(classSessions.id, id));

        if (!session) {
          return reply.code(404).send({ error: 'Session not found' });
        }

        if (session.tutorId !== tutor.id) {
          return reply.code(403).send({ error: 'Not assigned to this class' });
        }

        // Update session notes
        const [updated] = await db
          .update(classSessions)
          .set({ notes, updatedAt: new Date() })
          .where(eq(classSessions.id, id))
          .returning();

        return reply.send({
          message: 'Notes updated successfully',
          session: updated,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to update notes' });
      }
    }
  );

  // Mark attendance for a session
  fastify.post(
    '/tutor/sessions/:id/attendance',
    { preHandler: [authenticateUser, requireRole(['tutor'])] },
    async (request, reply) => {
      try {
        const { id: sessionId } = request.params as { id: string };
        const { attendance } = request.body as { 
          attendance: Array<{ 
            studentId: string; 
            attended: boolean;
            notes?: string;
          }>
        };
        const userId = request.user!.id;

        // Get tutor ID
        const [tutor] = await db
          .select()
          .from(tutors)
          .where(eq(tutors.userId, userId));

        if (!tutor) {
          return reply.code(404).send({ error: 'Tutor profile not found' });
        }

        // Verify session belongs to tutor's class
        const [session] = await db
          .select({
            sessionId: classSessions.id,
            classId: classSessions.classId,
            tutorId: classes.tutorId,
          })
          .from(classSessions)
          .innerJoin(classes, eq(classSessions.classId, classes.id))
          .where(eq(classSessions.id, sessionId));

        if (!session || session.tutorId !== tutor.id) {
          return reply.code(404).send({ error: 'Session not found' });
        }

        // Delete existing attendance for this session
        await db
          .delete(sessionAttendance)
          .where(eq(sessionAttendance.sessionId, sessionId));

        // Insert new attendance records
        if (attendance.length > 0) {
          for (const record of attendance) {
            // Get enrollment for this student
            const enrollment = await db.query.classEnrollments.findFirst({
              where: and(
                eq(classEnrollments.studentId, record.studentId),
                eq(classEnrollments.classId, session.classId)
              )
            });

            if (enrollment) {
              // Insert attendance
              await db.insert(sessionAttendance).values({
                sessionId,
                studentId: record.studentId,
                enrollmentId: enrollment.id,
                attended: record.attended,
                isTrialLesson: enrollment.isTrialActive,
                notes: record.notes,
              });

              // Update trial progress if attended
              if (record.attended) {
                await paymentService.updateTrialProgress(
                  record.studentId,
                  sessionId,
                  true
                );
              }
            }
          }
        }

        // Mark session as completed if all attendance is recorded
        await db
          .update(classSessions)
          .set({ 
            status: 'completed',
            updatedAt: new Date() 
          })
          .where(eq(classSessions.id, sessionId));

        return reply.send({ message: 'Attendance marked successfully' });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to mark attendance' });
      }
    }
  );

  // Get attendance for a session
  fastify.get(
    '/tutor/sessions/:id/attendance',
    { preHandler: [authenticateUser, requireRole(['tutor'])] },
    async (request, reply) => {
      try {
        const { id: sessionId } = request.params as { id: string };
        const userId = request.user!.id;

        // Get tutor ID
        const [tutor] = await db
          .select()
          .from(tutors)
          .where(eq(tutors.userId, userId));

        if (!tutor) {
          return reply.code(404).send({ error: 'Tutor profile not found' });
        }

        // Verify session belongs to tutor's class
        const [session] = await db
          .select({
            sessionId: classSessions.id,
            tutorId: classes.tutorId,
          })
          .from(classSessions)
          .innerJoin(classes, eq(classSessions.classId, classes.id))
          .where(eq(classSessions.id, sessionId));

        if (!session || session.tutorId !== tutor.id) {
          return reply.code(404).send({ error: 'Session not found' });
        }

        const attendanceRecords = await db
          .select({
            attendance: sessionAttendance,
            student: {
              id: users.id,
              name: users.name,
              email: users.email,
            }
          })
          .from(sessionAttendance)
          .innerJoin(users, eq(sessionAttendance.studentId, users.id))
          .where(eq(sessionAttendance.sessionId, sessionId));

        return reply.send({ attendance: attendanceRecords });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch attendance' });
      }
    }
  );

  // Approve student enrollment
  fastify.post(
    '/tutor/enrollments/:id/approve',
    { preHandler: [authenticateUser, requireRole(['tutor'])] },
    async (request, reply) => {
      try {
        const { id: enrollmentId } = request.params as { id: string };
        const userId = request.user!.id;

        // Get tutor ID
        const [tutor] = await db
          .select()
          .from(tutors)
          .where(eq(tutors.userId, userId));

        if (!tutor) {
          return reply.code(404).send({ error: 'Tutor profile not found' });
        }

        // Get enrollment and verify tutor owns the class
        const [enrollment] = await db
          .select({
            enrollmentId: classEnrollments.id,
            classId: classEnrollments.classId,
            enrollmentStatus: classEnrollments.enrollmentStatus,
            tutorId: classes.tutorId,
          })
          .from(classEnrollments)
          .innerJoin(classes, eq(classEnrollments.classId, classes.id))
          .where(eq(classEnrollments.id, enrollmentId));

        if (!enrollment) {
          return reply.code(404).send({ error: 'Enrollment not found' });
        }

        if (enrollment.tutorId !== tutor.id) {
          return reply.code(403).send({ error: 'Not authorized to approve this enrollment' });
        }

        if (enrollment.enrollmentStatus !== 'pending') {
          return reply.code(400).send({ error: 'Enrollment is not pending' });
        }

        // Update enrollment status to active
        await db
          .update(classEnrollments)
          .set({
            enrollmentStatus: 'active',
            updatedAt: new Date()
          })
          .where(eq(classEnrollments.id, enrollmentId));

        return reply.send({ message: 'Enrollment approved successfully' });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to approve enrollment' });
      }
    }
  );

  // Reject student enrollment
  fastify.post(
    '/tutor/enrollments/:id/reject',
    { preHandler: [authenticateUser, requireRole(['tutor'])] },
    async (request, reply) => {
      try {
        const { id: enrollmentId } = request.params as { id: string };
        const userId = request.user!.id;

        // Get tutor ID
        const [tutor] = await db
          .select()
          .from(tutors)
          .where(eq(tutors.userId, userId));

        if (!tutor) {
          return reply.code(404).send({ error: 'Tutor profile not found' });
        }

        // Get enrollment and verify tutor owns the class
        const [enrollment] = await db
          .select({
            enrollmentId: classEnrollments.id,
            classId: classEnrollments.classId,
            enrollmentStatus: classEnrollments.enrollmentStatus,
            tutorId: classes.tutorId,
          })
          .from(classEnrollments)
          .innerJoin(classes, eq(classEnrollments.classId, classes.id))
          .where(eq(classEnrollments.id, enrollmentId));

        if (!enrollment) {
          return reply.code(404).send({ error: 'Enrollment not found' });
        }

        if (enrollment.tutorId !== tutor.id) {
          return reply.code(403).send({ error: 'Not authorized to reject this enrollment' });
        }

        if (enrollment.enrollmentStatus !== 'pending') {
          return reply.code(400).send({ error: 'Enrollment is not pending' });
        }

        // Update enrollment status to dropped
        await db
          .update(classEnrollments)
          .set({
            enrollmentStatus: 'dropped',
            droppedAt: new Date(),
            updatedAt: new Date()
          })
          .where(eq(classEnrollments.id, enrollmentId));

        return reply.send({ message: 'Enrollment rejected successfully' });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to reject enrollment' });
      }
    }
  );
}