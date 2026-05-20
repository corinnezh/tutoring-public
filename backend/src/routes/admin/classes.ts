// src/routes/admin/classes.ts
import { FastifyInstance } from 'fastify';
import { db } from '../../db';
import { 
  subjects,
  classes,
  classSessions, 
  classEnrollments, 
  tutors, 
  users,
  terms 
} from '../../db/schema';
import { authenticateUser, requireRole } from '../../middleware/auth';
import { eq, and, sql } from 'drizzle-orm';
import { generateSessions } from '../../utils/sessionGenerator';

export async function adminClassRoutes(fastify: FastifyInstance) {
  
  // Get all classes with enrollment counts
  fastify.get(
    '/admin/classes',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const allClasses = await db
          .select({
            id: classes.id,
            subjectId: classes.subjectId,
            subjectName: subjects.name,
            yearLevel: classes.yearLevel,
            tutorId: classes.tutorId,
            termId: classes.termId,
            termName: terms.name,
            dayOfWeek: classes.dayOfWeek,
            startTime: classes.startTime,
            durationMinutes: classes.durationMinutes,
            maxCapacity: classes.maxCapacity,
            bookingType: classes.bookingType,
            meetingLink: classes.meetingLink,
            notes: classes.notes,
            createdAt: classes.createdAt,
            enrollmentCount: sql<number>`(
              SELECT COUNT(*)::int
              FROM ${classEnrollments}
              WHERE ${classEnrollments.classId} = ${classes.id}
              AND ${classEnrollments.enrollmentStatus} = 'active'
            )`,
          })
          .from(classes)
          .leftJoin(subjects, eq(classes.subjectId, subjects.id))
          .leftJoin(terms, eq(classes.termId, terms.id))
          .orderBy(terms.startDate);

        return reply.send({ classes: allClasses });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch classes' });
      }
    }
  );

  // Get single class with details
  fastify.get(
    '/admin/classes/:id',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { id } = request.params as { id: string };

        const [classDetails] = await db
          .select({
            id: classes.id,
            subjectId: classes.subjectId,
            subjectName: subjects.name,
            yearLevel: classes.yearLevel,
            description: classes.description,
            trialLessonsAllowed: subjects.trialLessonsAllowed,
            tutorId: classes.tutorId,
            tutorName: users.name,
            tutorEmail: users.email,
            termId: classes.termId,
            termName: terms.name,
            termStartDate: terms.startDate,
            termEndDate: terms.endDate,
            dayOfWeek: classes.dayOfWeek,
            startTime: classes.startTime,
            durationMinutes: classes.durationMinutes,
            maxCapacity: classes.maxCapacity,
            bookingType: classes.bookingType,
            meetingLink: classes.meetingLink,
            notes: classes.notes,
            createdAt: classes.createdAt,
          })
          .from(classes)
          .innerJoin(subjects, eq(classes.subjectId, subjects.id))
          .innerJoin(tutors, eq(classes.tutorId, tutors.id))
          .innerJoin(users, eq(tutors.userId, users.id))
          .leftJoin(terms, eq(classes.termId, terms.id))
          .where(eq(classes.id, id));

        if (!classDetails) {
          return reply.code(404).send({ error: 'Class not found' });
        }

        // Get sessions for this class
        const sessions = await db
          .select()
          .from(classSessions)
          .where(eq(classSessions.classId, id))
          .orderBy(classSessions.scheduledAt);

        // Get enrollments (active students)
        const enrollments = await db
          .select({
            id: classEnrollments.id,
            studentId: classEnrollments.studentId,
            studentName: users.name,
            studentEmail: users.email,
            enrollmentStatus: classEnrollments.enrollmentStatus,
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

        // Get pending enrollments
        const pendingEnrollments = await db
          .select({
            id: classEnrollments.id,
            studentId: classEnrollments.studentId,
            studentName: users.name,
            studentEmail: users.email,
            enrollmentStatus: classEnrollments.enrollmentStatus,
            isTrialActive: classEnrollments.isTrialActive,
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
          enrollments,
          pendingEnrollments,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch class details' });
      }
    }
  );

  // Create a class (with automatic session generation)
  fastify.post(
    '/admin/classes',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const {
          subjectId,
          yearLevel,
          termId,
          tutorId,
          dayOfWeek,
          startTime,
          durationMinutes,
          maxCapacity,
          bookingType,
          meetingLink,
          description,
          notes,
        } = request.body as {
          subjectId: string;
          yearLevel: string;
          termId: string;
          tutorId: string;
          dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
          startTime: string;
          durationMinutes: number;
          maxCapacity: number;
          bookingType?: 'open' | 'private' | 'admin_only';
          meetingLink?: string;
          description?: string;
          notes?: string;
        };

        if (!subjectId || !yearLevel || !termId || !tutorId || !dayOfWeek || !startTime || !durationMinutes || !maxCapacity) {
          return reply.code(400).send({ error: 'Missing required fields' });
        }

        // Verify the subject exists
        const [existingSubject] = await db
          .select()
          .from(subjects)
          .where(eq(subjects.id, subjectId));

        if (!existingSubject) {
          return reply.code(400).send({ error: 'Invalid subject ID - subject does not exist' });
        }

        // Verify the term exists
        const [existingTerm] = await db
          .select()
          .from(terms)
          .where(eq(terms.id, termId));

        if (!existingTerm) {
          return reply.code(400).send({ error: 'Invalid term ID - term does not exist' });
        }

        // Verify the tutor exists
        const [existingTutor] = await db
          .select()
          .from(tutors)
          .where(eq(tutors.id, tutorId));

        if (!existingTutor) {
          const allTutors = await db.select({ id: tutors.id, userId: tutors.userId }).from(tutors);
          fastify.log.error({
            receivedTutorId: tutorId,
            allTutorIds: allTutors.map(t => ({ id: t.id, userId: t.userId }))
          }, 'Tutor with ID not found in tutors table');
          return reply.code(400).send({
            error: 'Invalid tutor ID - tutor does not exist',
            receivedId: tutorId,
            availableTutors: allTutors.length
          });
        }

        // Create the class
        const [newClass] = await db
          .insert(classes)
          .values({
            subjectId,
            yearLevel,
            termId,
            tutorId,
            dayOfWeek,
            startTime,
            durationMinutes,
            maxCapacity,
            bookingType: bookingType || 'open',
            meetingLink,
            description,
            notes,
          })
          .returning();

        // Generate sessions for this class
        const sessions = generateSessions(
          newClass.id,
          existingTerm.startDate,
          existingTerm.endDate,
          dayOfWeek,
          startTime,
          durationMinutes,
          meetingLink
        );

        // Insert all sessions
        if (sessions.length > 0) {
          await db.insert(classSessions).values(sessions);
        }

        return reply.code(201).send({
          message: 'Class created successfully',
          class: newClass,
          sessionCount: sessions.length,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to create class' });
      }
    }
  );

  fastify.get(
    '/admin/subjects',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const allSubjects = await db
          .select()
          .from(subjects)
          .orderBy(subjects.name);

        return reply.send({ subjects: allSubjects });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch subjects' });
      }
    }
  );

  // Update class
  fastify.patch(
    '/admin/classes/:id',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { id } = request.params as { id: string };
        const updates = request.body as Partial<{
          tutorId: string;
          dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
          startTime: string;
          durationMinutes: number;
          maxCapacity: number;
          bookingType: 'open' | 'private' | 'admin_only';
          meetingLink: string;
          description: string;
          notes: string;
        }>;

        fastify.log.info({ updates }, 'Received update request');

        if (updates.tutorId) {
          const [existingTutor] = await db
            .select()
            .from(tutors)
            .where(eq(tutors.id, updates.tutorId));

          if (!existingTutor) {
            return reply.code(400).send({
              error: 'Invalid tutor ID - tutor does not exist',
              receivedId: updates.tutorId
            });
          }
        }

        const cleanUpdates: Record<string, any> = {};
        
        if (updates.tutorId !== undefined) cleanUpdates.tutorId = updates.tutorId;
        if (updates.dayOfWeek !== undefined) cleanUpdates.dayOfWeek = updates.dayOfWeek;
        if (updates.startTime !== undefined) cleanUpdates.startTime = updates.startTime;
        if (updates.durationMinutes !== undefined) cleanUpdates.durationMinutes = updates.durationMinutes;
        if (updates.maxCapacity !== undefined) cleanUpdates.maxCapacity = updates.maxCapacity;
        if (updates.bookingType !== undefined) cleanUpdates.bookingType = updates.bookingType;
        if (updates.meetingLink !== undefined) cleanUpdates.meetingLink = updates.meetingLink;
        if (updates.description !== undefined) cleanUpdates.description = updates.description;
        if (updates.notes !== undefined) cleanUpdates.notes = updates.notes;
        
        cleanUpdates.updatedAt = new Date();

        fastify.log.info({ cleanUpdates }, 'Clean updates to apply');

        // Update the class
        const [updatedClass] = await db
          .update(classes)
          .set(cleanUpdates)
          .where(eq(classes.id, id))
          .returning();

        if (!updatedClass) {
          return reply.code(404).send({ error: 'Class not found' });
        }

        fastify.log.info({ updatedClass }, 'Class updated');

        // If schedule fields were updated, regenerate future sessions
        const scheduleFieldsChanged = 
          updates.dayOfWeek !== undefined || 
          updates.startTime !== undefined || 
          updates.durationMinutes !== undefined || 
          updates.meetingLink !== undefined;

        if (scheduleFieldsChanged) {
          fastify.log.info('Schedule fields changed, regenerating future sessions');
          
          const now = new Date();

          try {
            // Get term to know end date
            const [term] = await db
              .select()
              .from(terms)
              .where(eq(terms.id, updatedClass.termId));

            if (term) {
              // Delete future sessions
              const deleteResult = await db
                .delete(classSessions)
                .where(
                  and(
                    eq(classSessions.classId, id),
                    sql`${classSessions.scheduledAt} > ${now}`
                  )
                );

              fastify.log.info({ deleteResult }, 'Deleted future sessions');

              // Generate new sessions
              const newSessions = generateSessions(
                updatedClass.id,
                now,
                term.endDate, 
                updatedClass.dayOfWeek,
                updatedClass.startTime,
                updatedClass.durationMinutes,
                updatedClass.meetingLink
              );

              fastify.log.info({ sessionCount: newSessions.length }, 'Generated new sessions');

              // Insert new sessions if any
              if (newSessions.length > 0) {
                await db.insert(classSessions).values(newSessions);
                fastify.log.info('Inserted new sessions');
              }
            }
          } catch (sessionError) {
            fastify.log.error({ error: sessionError }, 'Error regenerating sessions');
            // Don't fail the whole request if session regeneration fails
            // The class update succeeded
          }
        }

        return reply.send({
          message: 'Class updated successfully',
          class: updatedClass,
        });
      } catch (error) {
        fastify.log.error({ error }, 'Failed to update class');
        return reply.code(500).send({ 
          error: 'Failed to update class',
          details: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }
  );

  // Delete class (and all its sessions)
  fastify.delete(
    '/admin/classes/:id',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { id } = request.params as { id: string };

        const [deletedClass] = await db
          .delete(classes)
          .where(eq(classes.id, id))
          .returning();

        if (!deletedClass) {
          return reply.code(404).send({ error: 'Class not found' });
        }

        return reply.send({
          message: 'Class deleted successfully',
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to delete class' });
      }
    }
  );

  // Create a session
  fastify.post(
    '/admin/sessions',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { classId, scheduledAt, durationMinutes, status, meetingLink, notes } = request.body as {
          classId: string;
          scheduledAt: string;
          durationMinutes: number;
          status?: 'scheduled' | 'completed' | 'cancelled';
          meetingLink?: string;
          notes?: string;
        };

        if (!classId || !scheduledAt || !durationMinutes) {
          return reply.code(400).send({ error: 'Missing required fields' });
        }

        // Verify class exists
        const [classDetails] = await db
          .select()
          .from(classes)
          .where(eq(classes.id, classId));

        if (!classDetails) {
          return reply.code(404).send({ error: 'Class not found' });
        }

        // Create the session
        const [newSession] = await db
          .insert(classSessions)
          .values({
            classId,
            scheduledAt: new Date(scheduledAt),
            durationMinutes,
            status: status || 'scheduled',
            meetingLink: meetingLink || classDetails.meetingLink,
            notes,
          })
          .returning();

        return reply.code(201).send({
          message: 'Session created successfully',
          session: newSession,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to create session' });
      }
    }
  );

  // Update individual session
  fastify.patch(
    '/admin/sessions/:id',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { id } = request.params as { id: string };
        const updates = request.body as Partial<{
          scheduledAt: string;
          durationMinutes: number;
          status: 'scheduled' | 'completed' | 'cancelled';
          meetingLink: string;
          notes: string;
        }>;

        const updateData: any = { ...updates, updatedAt: new Date() };
        if (updates.scheduledAt) {
          updateData.scheduledAt = new Date(updates.scheduledAt);
        }

        const [updatedSession] = await db
          .update(classSessions)
          .set(updateData)
          .where(eq(classSessions.id, id))
          .returning();

        if (!updatedSession) {
          return reply.code(404).send({ error: 'Session not found' });
        }

        return reply.send({
          message: 'Session updated successfully',
          session: updatedSession,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to update session' });
      }
    }
  );
}