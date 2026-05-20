// src/routes/student/index.ts (or wherever this is)
import { FastifyInstance } from 'fastify';
import { db } from '../../db';
import { 
  classes,
  classSessions, 
  classEnrollments, 
  users, 
  tutors,
  subjects,
  terms 
} from '../../db/schema';
import { authenticateUser, requireRole } from '../../middleware/auth';
import { eq, and, or, sql } from 'drizzle-orm';

export async function studentRoutes(fastify: FastifyInstance) {
  // Get all open enrollment classes (PUBLIC - no auth required for browsing)
  fastify.get(
    '/student/classes/available',
    async (request, reply) => {
      try {
        // Get user ID if authenticated, otherwise null
        const userId = request.user?.id || null;

        // Get all open enrollment classes
        const availableClasses = await db
          .select({
            id: classes.id,
            subjectId: classes.subjectId,
            subjectName: subjects.name,
            yearLevel: classes.yearLevel,
            description: classes.description,
            tutorId: classes.tutorId,
            tutorName: users.name,
            termId: classes.termId,
            termName: terms.name,
            termStartDate: terms.startDate,
            termEndDate: terms.endDate,
            dayOfWeek: classes.dayOfWeek,
            startTime: classes.startTime,
            durationMinutes: classes.durationMinutes,
            maxCapacity: classes.maxCapacity,
            bookingType: classes.bookingType,
            enrollmentCount: sql<number>`(
              SELECT COUNT(*)::int
              FROM ${classEnrollments}
              WHERE ${classEnrollments.classId} = ${classes.id}
              AND ${classEnrollments.enrollmentStatus} = 'active'
            )`,
          })
          .from(classes)
          .innerJoin(subjects, eq(classes.subjectId, subjects.id))
          .innerJoin(tutors, eq(classes.tutorId, tutors.id))
          .innerJoin(users, eq(tutors.userId, users.id))
          .leftJoin(terms, eq(classes.termId, terms.id))
          .where(eq(classes.bookingType, 'open'));

        // If user is authenticated, check enrollment status
        let classesWithStatus = availableClasses;
        if (userId) {
          const studentEnrollments = await db
            .select({
              classId: classEnrollments.classId,
              status: classEnrollments.enrollmentStatus,
              isTrialActive: classEnrollments.isTrialActive,
              trialLessonsRemaining: classEnrollments.trialLessonsRemaining,
            })
            .from(classEnrollments)
            .where(eq(classEnrollments.studentId, userId));

          const enrollmentMap = new Map(
            studentEnrollments.map(e => [e.classId, e])
          );

          classesWithStatus = availableClasses.map(c => ({
            ...c,
            enrollmentStatus: enrollmentMap.get(c.id)?.status || null,
            isTrialActive: enrollmentMap.get(c.id)?.isTrialActive || null,
            trialLessonsRemaining: enrollmentMap.get(c.id)?.trialLessonsRemaining || null,
          }));
        } else {
          classesWithStatus = availableClasses.map(c => ({
            ...c,
            enrollmentStatus: null,
            isTrialActive: null,
            trialLessonsRemaining: null,
          }));
        }

        return reply.send({ classes: classesWithStatus });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch available classes' });
      }
    }
  );

  // Request to enroll in a class
  fastify.post(
    '/student/classes/:id/enroll',
    { preHandler: [authenticateUser, requireRole(['student'])] },
    async (request, reply) => {
      try {
        const { id } = request.params as { id: string };
        const studentId = request.user!.id;

        // Check if class exists and is open
        const classDetails = await db.query.classes.findFirst({
          where: eq(classes.id, id),
          with: { subject: true }
        });

        if (!classDetails) {
          return reply.code(404).send({ error: 'Class not found' });
        }

        if (classDetails.bookingType !== 'open') {
          return reply.code(403).send({ error: 'This class is not open for enrollment' });
        }

        // Check if already enrolled or pending
        const existing = await db.query.classEnrollments.findFirst({
          where: and(
            eq(classEnrollments.classId, id),
            eq(classEnrollments.studentId, studentId)
          )
        });

        if (existing) {
          if (existing.enrollmentStatus === 'active') {
            return reply.code(400).send({ error: 'Already enrolled in this class' });
          } else if (existing.enrollmentStatus === 'pending') {
            return reply.code(400).send({ error: 'Enrollment request already pending' });
          }
        }

        // Create pending enrollment with trial tracking
        const [enrollment] = await db
          .insert(classEnrollments)
          .values({
            classId: id,
            studentId,
            enrollmentStatus: 'pending',
            isTrialActive: true,
            trialLessonsRemaining: classDetails.subject.trialLessonsAllowed,
          })
          .returning();

        return reply.code(201).send({
          message: 'Enrollment request submitted',
          enrollment,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to request enrollment' });
      }
    }
  );

  // Get student's enrolled classes
  fastify.get(
    '/student/classes/enrolled',
    { preHandler: [authenticateUser, requireRole(['student'])] },
    async (request, reply) => {
      try {
        const studentId = request.user!.id;

        const enrolledClasses = await db
          .select({
            enrollmentId: classEnrollments.id,
            classId: classes.id,
            subjectId: subjects.id,
            subjectName: subjects.name,
            yearLevel: classes.yearLevel,
            tutorId: classes.tutorId,
            tutorName: users.name,
            termId: classes.termId,
            termName: terms.name,
            termStartDate: terms.startDate,
            termEndDate: terms.endDate,
            dayOfWeek: classes.dayOfWeek,
            startTime: classes.startTime,
            durationMinutes: classes.durationMinutes,
            maxCapacity: classes.maxCapacity,
            meetingLink: classes.meetingLink,
            enrollmentStatus: classEnrollments.enrollmentStatus,
            isTrialActive: classEnrollments.isTrialActive,
            trialLessonsRemaining: classEnrollments.trialLessonsRemaining,
            billingStartDate: classEnrollments.billingStartDate,
            enrolledAt: classEnrollments.enrolledAt,
          })
          .from(classEnrollments)
          .innerJoin(classes, eq(classEnrollments.classId, classes.id))
          .innerJoin(subjects, eq(classes.subjectId, subjects.id))
          .innerJoin(tutors, eq(classes.tutorId, tutors.id))
          .innerJoin(users, eq(tutors.userId, users.id))
          .leftJoin(terms, eq(classes.termId, terms.id))
          .where(
            and(
              eq(classEnrollments.studentId, studentId),
              or(
                eq(classEnrollments.enrollmentStatus, 'active'),
                eq(classEnrollments.enrollmentStatus, 'pending')
              )
            )
          );

        return reply.send({ classes: enrolledClasses });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch enrolled classes' });
      }
    }
  );

  // Get class details (for enrolled students)
  fastify.get(
    '/student/classes/:id',
    { preHandler: [authenticateUser, requireRole(['student'])] },
    async (request, reply) => {
      try {
        const { id } = request.params as { id: string };
        const studentId = request.user!.id;

        // Verify student is enrolled
        const enrollment = await db.query.classEnrollments.findFirst({
          where: and(
            eq(classEnrollments.classId, id),
            eq(classEnrollments.studentId, studentId),
            eq(classEnrollments.enrollmentStatus, 'active')
          )
        });

        if (!enrollment) {
          return reply.code(403).send({ error: 'Not enrolled in this class' });
        }

        // Get class details
        const classDetails = await db.query.classes.findFirst({
          where: eq(classes.id, id),
          with: {
            subject: true,
            tutor: {
              with: { user: true }
            },
            term: true
          }
        });

        if (!classDetails) {
          return reply.code(404).send({ error: 'Class not found' });
        }

        // Get sessions
        const sessions = await db
          .select()
          .from(classSessions)
          .where(eq(classSessions.classId, id))
          .orderBy(classSessions.scheduledAt);

        return reply.send({
          class: classDetails,
          enrollment,
          sessions,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch class details' });
      }
    }
  );
}