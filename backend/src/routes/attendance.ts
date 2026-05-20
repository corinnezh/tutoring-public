// src/routes/admin/attendance.ts
import { FastifyInstance } from 'fastify';
import { db } from '../db';
import { sessionAttendance, classEnrollments, classSessions, billingCycles } from '../db/schema';
import { eq, and } from 'drizzle-orm';
import { PaymentService } from '../services/payment.service';
import { authenticateUser, requireRole } from '../middleware/auth';

const paymentService = new PaymentService();

export async function attendanceRoutes(fastify: FastifyInstance) {
  
  // Mark attendance for a session (admin or tutor)
  // Mark attendance for a single student (kept for backwards compatibility)
fastify.post(
  '/attendance/mark',
  { preHandler: [authenticateUser, requireRole(['admin', 'tutor'])] },
  async (request, reply) => {
    try {
      const { sessionId, studentId, attended, notes } = request.body as {
        sessionId: string;
        studentId: string;
        attended: boolean;
        notes?: string;
      };

      const session = await db.query.classSessions.findFirst({
        where: eq(classSessions.id, sessionId),
        with: {
          class: {
            with: {
              term: true
            }
          }
        }
      });

      if (!session) {
        return reply.code(404).send({ error: 'Session not found' });
      }

      const enrollment = await db.query.classEnrollments.findFirst({
        where: and(
          eq(classEnrollments.studentId, studentId),
          eq(classEnrollments.classId, session.classId)
        ),
      });

      if (!enrollment) {
        return reply.code(404).send({ error: 'Student not enrolled in this course' });
      }

      const existingAttendance = await db.query.sessionAttendance.findFirst({
        where: and(
          eq(sessionAttendance.sessionId, sessionId),
          eq(sessionAttendance.studentId, studentId)
        ),
      });

      let attendanceRecord;

      if (existingAttendance) {
        // ✅ FIX: Only include notes if it's not undefined
        const updateData: any = {
          attended,
          updatedAt: new Date(),
        };
        if (notes !== undefined) {
          updateData.notes = notes || null;
        }

        [attendanceRecord] = await db
          .update(sessionAttendance)
          .set(updateData)
          .where(eq(sessionAttendance.id, existingAttendance.id))
          .returning();
      } else {
        // ✅ FIX: Convert undefined to null
        [attendanceRecord] = await db
          .insert(sessionAttendance)
          .values({
            sessionId,
            studentId,
            enrollmentId: enrollment.id,
            attended,
            isTrialLesson: enrollment.isTrialActive,
            notes: notes || null, // Convert undefined/empty string to null
          })
          .returning();
      }

      if (attended) {
        try {
          const updatedEnrollment = await paymentService.updateTrialProgress(
            studentId, 
            sessionId, 
            true
          );

          if (updatedEnrollment && !updatedEnrollment.isTrialActive && enrollment.isTrialActive) {
            fastify.log.info(`🎓 Student ${studentId} completed trial! Generating invoice...`);

            const billingCycle = await db.query.billingCycles.findFirst({
              where: eq(billingCycles.termId, session.class.termId),
            });

            if (billingCycle) {
              try {
                const invoice = await paymentService.generateInvoiceForStudent(
                  studentId,
                  billingCycle.id
                );

                if (invoice) {
                  fastify.log.info(`✅ Invoice ${invoice.invoiceNumber} generated after trial completion`);
                }
              } catch (invoiceError) {
                fastify.log.error(invoiceError, '❌ Failed to generate invoice after trial');
              }
            }
          }
        } catch (error) {
          fastify.log.error(error, 'Failed to update trial progress');
        }
      }

      return reply.send({
        message: 'Attendance marked successfully',
        attendance: attendanceRecord,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to mark attendance' });
    }
  }
);

  // Batch mark attendance for multiple students
  // Batch mark attendance for a session
fastify.post(
  '/sessions/:sessionId/attendance',
  { preHandler: [authenticateUser, requireRole(['admin', 'tutor'])] },
  async (request, reply) => {
    try {
      const { sessionId } = request.params as { sessionId: string };
      const { attendance: attendanceList } = request.body as {
        attendance: Array<{
          studentId: string;
          attended: boolean;
          notes?: string;
        }>;
      };

      // Get the session to find the course offering
      const session = await db.query.classSessions.findFirst({
        where: eq(classSessions.id, sessionId),
        with: {
          class: {
            with: {
              term: true
            }
          }
        }
      });

      if (!session) {
        return reply.code(404).send({ error: 'Session not found' });
      }

      const results = {
        success: [] as any[],
        failed: [] as any[],
      };

      for (const item of attendanceList) {
        try {
          // Get enrollment for this student in this course offering
          const enrollment = await db.query.classEnrollments.findFirst({
            where: and(
              eq(classEnrollments.studentId, item.studentId),
              eq(classEnrollments.classId, session.classId)
            ),
          });

          if (!enrollment) {
            results.failed.push({
              studentId: item.studentId,
              error: 'Student not enrolled in this course',
            });
            continue;
          }

          // Check if attendance exists
          const existing = await db.query.sessionAttendance.findFirst({
            where: and(
              eq(sessionAttendance.sessionId, sessionId),
              eq(sessionAttendance.studentId, item.studentId)
            ),
          });

          let record;
          
          if (existing) {
            // ✅ FIX: Only include notes if it's not undefined
            const updateData: any = {
              attended: item.attended,
              updatedAt: new Date(),
            };
            if (item.notes !== undefined) {
              updateData.notes = item.notes || null; // Convert empty string to null
            }

            [record] = await db
              .update(sessionAttendance)
              .set(updateData)
              .where(eq(sessionAttendance.id, existing.id))
              .returning();
          } else {
            // ✅ FIX: Only include notes if it's not undefined
            [record] = await db
              .insert(sessionAttendance)
              .values({
                sessionId,
                studentId: item.studentId,
                enrollmentId: enrollment.id,
                attended: item.attended,
                isTrialLesson: enrollment.isTrialActive,
                notes: item.notes || null, // Convert undefined/empty string to null
              })
              .returning();
          }

          // Update trial progress if attended
          if (item.attended) {
            try {
              const updatedEnrollment = await paymentService.updateTrialProgress(
                item.studentId, 
                sessionId, 
                true
              );

              // **CHECK IF TRIAL JUST COMPLETED**
              if (updatedEnrollment && !updatedEnrollment.isTrialActive && enrollment.isTrialActive) {
                fastify.log.info(`🎓 Student ${item.studentId} completed trial! Generating invoice...`);

                const billingCycle = await db.query.billingCycles.findFirst({
                  where: eq(billingCycles.termId, session.class.termId),
                });

                if (billingCycle) {
                  try {
                    const invoice = await paymentService.generateInvoiceForStudent(
                      item.studentId,
                      billingCycle.id
                    );

                    if (invoice) {
                      fastify.log.info(`✅ Invoice ${invoice.invoiceNumber} generated after trial`);
                    }
                  } catch (invoiceError) {
                    fastify.log.error(invoiceError, 'Failed to generate invoice after trial');
                  }
                }
              }
            } catch (error) {
              fastify.log.error(error, 'Failed to update trial progress');
            }
          }

          results.success.push(record);
        } catch (error: any) {
          fastify.log.error(error, `Failed to process attendance for student ${item.studentId}`);
          results.failed.push({
            studentId: item.studentId,
            error: error.message,
          });
        }
      }

      return reply.send({
        message: 'Batch attendance marking completed',
        results: {
          successCount: results.success.length,
          failedCount: results.failed.length,
          success: results.success,
          failed: results.failed,
        },
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to batch mark attendance' });
    }
  }
);

  // Get attendance for a session with student details
  fastify.get(
    '/sessions/:sessionId/attendance',
    { preHandler: [authenticateUser, requireRole(['admin', 'tutor'])] },
    async (request, reply) => {
      try {
        const { sessionId } = request.params as { sessionId: string };

        const attendance = await db.query.sessionAttendance.findMany({
          where: eq(sessionAttendance.sessionId, sessionId),
          with: {
            student: {
              columns: {
                id: true,
                name: true,
                email: true,
              }
            },
            enrollment: {
              columns: {
                isTrialActive: true,
                trialLessonsRemaining: true,
                billingStartDate: true,
              }
            }
          }
        });

        return reply.send({ attendance });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch attendance' });
      }
    }
  );

  // Get student's attendance history for a course offering
  fastify.get(
    '/attendance/student/:studentId/course/:courseOfferingId',
    { preHandler: [authenticateUser, requireRole(['admin', 'tutor'])] },
    async (request, reply) => {
      try {
        const { studentId, courseOfferingId } = request.params as { 
          studentId: string; 
          courseOfferingId: string;
        };

        const sessions = await db.query.classSessions.findMany({
          where: eq(classSessions.classId, courseOfferingId),
        });

        const sessionIds = sessions.map(s => s.id);

        const attendance = await db.query.sessionAttendance.findMany({
          where: and(
            eq(sessionAttendance.studentId, studentId),
          ),
          with: {
            session: true
          }
        });

        const totalSessions = sessions.length;
        const attendedCount = attendance.filter(a => a.attended).length;
        const trialCount = attendance.filter(a => a.isTrialLesson && a.attended).length;
        const billableCount = attendance.filter(a => !a.isTrialLesson && a.attended).length;

        return reply.send({
          attendance,
          statistics: {
            totalSessions,
            attendedCount,
            trialCount,
            billableCount,
            attendanceRate: totalSessions > 0 ? (attendedCount / totalSessions * 100).toFixed(1) : 0,
          }
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch student attendance' });
      }
    }
  );

  // Update attendance record
  fastify.patch(
    '/attendance/:attendanceId',
    { preHandler: [authenticateUser, requireRole(['admin', 'tutor'])] },
    async (request, reply) => {
      try {
        const { attendanceId } = request.params as { attendanceId: string };
        const { attended, notes } = request.body as {
          attended?: boolean;
          notes?: string;
        };

        const [updated] = await db
          .update(sessionAttendance)
          .set({
            ...(attended !== undefined && { attended }),
            ...(notes !== undefined && { notes }),
            updatedAt: new Date(),
          })
          .where(eq(sessionAttendance.id, attendanceId))
          .returning();

        if (!updated) {
          return reply.code(404).send({ error: 'Attendance record not found' });
        }

        if (attended === true && !updated.attended) {
          try {
            await paymentService.updateTrialProgress(
              updated.studentId, 
              updated.sessionId, 
              true
            );
          } catch (error) {
            fastify.log.error(error, 'Failed to update trial progress');
          }
        }

        return reply.send({
          message: 'Attendance updated successfully',
          attendance: updated,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to update attendance' });
      }
    }
  );

  fastify.delete(
    '/attendance/:attendanceId',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { attendanceId } = request.params as { attendanceId: string };

        const [deleted] = await db
          .delete(sessionAttendance)
          .where(eq(sessionAttendance.id, attendanceId))
          .returning();

        if (!deleted) {
          return reply.code(404).send({ error: 'Attendance record not found' });
        }

        return reply.send({
          message: 'Attendance record deleted successfully',
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to delete attendance' });
      }
    }
  );
}