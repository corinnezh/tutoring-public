import { FastifyInstance } from 'fastify';
import { authenticateUser, requireRole } from '../middleware/auth';
import { NotificationService } from '../services/notification.service';
import { db } from '../db';
import { notifications } from '../db/schema';
import { sql, eq, desc } from 'drizzle-orm';

export async function notificationRoutes(fastify: FastifyInstance) {
  // Get user's notifications
  fastify.get(
    '/notifications',
    { preHandler: [authenticateUser] },
    async (request, reply) => {
      try {
        const userId = request.user!.id;
        const notifications = await NotificationService.getUserNotifications(userId);

        return reply.send({ notifications });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch notifications' });
      }
    }
  );

  // Get unread count
  fastify.get(
    '/notifications/unread/count',
    { preHandler: [authenticateUser] },
    async (request, reply) => {
      try {
        const userId = request.user!.id;
        const count = await NotificationService.getUnreadCount(userId);

        return reply.send({ count });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch unread count' });
      }
    }
  );

  // Mark notification as read
  fastify.patch(
    '/notifications/:id/read',
    { preHandler: [authenticateUser] },
    async (request, reply) => {
      try {
        const { id } = request.params as { id: string };
        const userId = request.user!.id;

        const updated = await NotificationService.markAsRead(id, userId);

        if (!updated) {
          return reply.code(404).send({ error: 'Notification not found' });
        }

        return reply.send({ notification: updated });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to mark as read' });
      }
    }
  );

  // Mark all as read
  fastify.patch(
    '/notifications/read-all',
    { preHandler: [authenticateUser] },
    async (request, reply) => {
      try {
        const userId = request.user!.id;
        await NotificationService.markAllAsRead(userId);

        return reply.send({ message: 'All notifications marked as read' });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to mark all as read' });
      }
    }
  );

  // Admin: Broadcast to students
  fastify.post(
    '/admin/notifications/broadcast/students',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { title, message } = request.body as { title: string; message: string };
        const senderId = request.user!.id;

        if (!title || !message) {
          return reply.code(400).send({ error: 'Title and message are required' });
        }

        const notifications = await NotificationService.broadcastToStudents(
          senderId,
          title,
          message
        );

        return reply.code(201).send({
          message: `Broadcast sent to ${notifications.length} students`,
          count: notifications.length,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to send broadcast' });
      }
    }
  );

  // Admin: Broadcast to tutors
  fastify.post(
    '/admin/notifications/broadcast/tutors',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { title, message } = request.body as { title: string; message: string };
        const senderId = request.user!.id;

        if (!title || !message) {
          return reply.code(400).send({ error: 'Title and message are required' });
        }

        const notifications = await NotificationService.broadcastToTutors(
          senderId,
          title,
          message
        );

        return reply.code(201).send({
          message: `Broadcast sent to ${notifications.length} tutors`,
          count: notifications.length,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to send broadcast' });
      }
    }
  );

  // Admin: Broadcast to everyone
  fastify.post(
    '/admin/notifications/broadcast/all',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { title, message } = request.body as { title: string; message: string };
        const senderId = request.user!.id;

        if (!title || !message) {
          return reply.code(400).send({ error: 'Title and message are required' });
        }

        const notifications = await NotificationService.broadcastToAll(
          senderId,
          title,
          message
        );

        return reply.code(201).send({
          message: `Broadcast sent to ${notifications.length} users`,
          count: notifications.length,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to send broadcast' });
      }
    }
  );

  // Admin: Notify specific class
  fastify.post(
    '/admin/notifications/class/:classGroupId',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { classGroupId } = request.params as { classGroupId: string };
        const { title, message } = request.body as { title: string; message: string };
        const senderId = request.user!.id;

        if (!title || !message) {
          return reply.code(400).send({ error: 'Title and message are required' });
        }

        const notifications = await NotificationService.notifyClassStudents(
          classGroupId,
          senderId,
          title,
          message
        );

        return reply.code(201).send({
          message: `Notification sent to ${notifications.length} students`,
          count: notifications.length,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to send notification' });
      }
    }
  );
  fastify.get(
    '/admin/notifications/sent',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const senderId = request.user!.id;

        // Get unique notifications sent by this admin with recipient counts
        const sentNotifications = await db
          .select({
            id: notifications.id,
            title: notifications.title,
            message: notifications.message,
            type: notifications.type,
            createdAt: notifications.createdAt,
            // This is a sample notification, get the first one as representative
            sampleRecipient: notifications.recipientId,
          })
          .from(notifications)
          .where(eq(notifications.senderId, senderId))
          .orderBy(desc(notifications.createdAt))
          .limit(100);

        // Group by title and message to get counts (since broadcasts create multiple records)
        const groupedNotifications = sentNotifications.reduce((acc, notification) => {
          const key = `${notification.title}-${notification.message}-${notification.createdAt}`;
          
          if (!acc[key]) {
            acc[key] = {
              ...notification,
              recipientCount: 1,
            };
          } else {
            acc[key].recipientCount++;
          }
          
          return acc;
        }, {} as Record<string, any>);

        // Convert back to array
        const result = Object.values(groupedNotifications);

        return reply.send({ notifications: result });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch sent notifications' });
      }
    }
  );

  // NEW: Get detailed recipients for a specific notification
  fastify.get(
    '/admin/notifications/:id/recipients',
    { preHandler: [authenticateUser, requireRole(['admin'])] },
    async (request, reply) => {
      try {
        const { id } = request.params as { id: string };
        const senderId = request.user!.id;

        // Verify this notification was sent by this admin
        const notification = await db
          .select()
          .from(notifications)
          .where(eq(notifications.id, id))
          .limit(1);

        if (!notification[0] || notification[0].senderId !== senderId) {
          return reply.code(404).send({ error: 'Notification not found' });
        }

        // Find all notifications with same title/message/timestamp (the broadcast group)
        const recipients = await db
          .select({
            recipientId: notifications.recipientId,
            isRead: notifications.isRead,
          })
          .from(notifications)
          .where(
            sql`${notifications.senderId} = ${senderId} 
                AND ${notifications.title} = ${notification[0].title}
                AND ${notifications.message} = ${notification[0].message}
                AND ${notifications.createdAt} = ${notification[0].createdAt}`
          );

        return reply.send({ 
          notification: notification[0],
          recipients,
          totalRecipients: recipients.length,
          readCount: recipients.filter(r => r.isRead).length,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch recipients' });
      }
    }
  );
}