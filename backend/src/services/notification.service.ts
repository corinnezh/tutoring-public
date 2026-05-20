import { db } from '../db';
import { notifications, users, classEnrollments } from '../db/schema';
import { eq, and, inArray, desc, count } from 'drizzle-orm';

interface CreateNotificationParams {
  recipientId: string;
  senderId?: string;
  type: 'enrollment_approved' | 'enrollment_rejected' | 'class_cancelled' | 'class_rescheduled' | 
        'new_resource' | 'new_task' | 'task_due_soon' | 'admin_broadcast' | 'session_reminder' |
        'invoice_generated' | 'payment_received' | 'payment_overdue';
  title: string;
  message: string;
  relatedClassId?: string;
  relatedSessionId?: string;
  relatedInvoiceId?: string;
}

export class NotificationService {
  // Create a single notification
  static async createNotification(params: CreateNotificationParams) {
    const [notification] = await db
      .insert(notifications)
      .values({
        recipientId: params.recipientId,
        senderId: params.senderId,
        type: params.type,
        title: params.title,
        message: params.message,
        relatedClassId: params.relatedClassId,
        relatedSessionId: params.relatedSessionId,
        relatedInvoiceId: params.relatedInvoiceId,
      })
      .returning();

    return notification;
  }

  // Create notifications for multiple recipients
  static async createBulkNotifications(
    recipientIds: string[],
    params: Omit<CreateNotificationParams, 'recipientId'>
  ) {
    if (recipientIds.length === 0) {
      return [];
    }

    const notificationData = recipientIds.map(recipientId => ({
      recipientId,
      senderId: params.senderId,
      type: params.type,
      title: params.title,
      message: params.message,
      relatedClassId: params.relatedClassId, // FIXED: was relatedCourseOfferingId
      relatedSessionId: params.relatedSessionId,
      relatedInvoiceId: params.relatedInvoiceId,
    }));

    const createdNotifications = await db
      .insert(notifications)
      .values(notificationData)
      .returning();

    return createdNotifications;
  }

  // Admin broadcast to all students
  static async broadcastToStudents(senderId: string, title: string, message: string) {
    const students = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, 'student'));

    const recipientIds = students.map(s => s.id);
    
    if (recipientIds.length === 0) {
      return [];
    }
    
    return this.createBulkNotifications(recipientIds, {
      senderId,
      type: 'admin_broadcast',
      title,
      message,
    });
  }

  // Admin broadcast to all tutors
  static async broadcastToTutors(senderId: string, title: string, message: string) {
    const tutors = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, 'tutor'));

    const recipientIds = tutors.map(t => t.id);
    
    if (recipientIds.length === 0) {
      return [];
    }
    
    return this.createBulkNotifications(recipientIds, {
      senderId,
      type: 'admin_broadcast',
      title,
      message,
    });
  }

  // Admin broadcast to everyone
  static async broadcastToAll(senderId: string, title: string, message: string) {
    const allUsers = await db
      .select({ id: users.id })
      .from(users)
      .where(inArray(users.role, ['student', 'tutor']));

    const recipientIds = allUsers.map(u => u.id);
    
    if (recipientIds.length === 0) {
      return [];
    }
    
    return this.createBulkNotifications(recipientIds, {
      senderId,
      type: 'admin_broadcast',
      title,
      message,
    });
  }

  // Notify students in a specific class
  static async notifyClassStudents(
    classId: string, // CHANGED: was courseOfferingId
    senderId: string,
    title: string,
    message: string,
    type: CreateNotificationParams['type'] = 'admin_broadcast'
  ) {
    const enrollments = await db
      .select({ studentId: classEnrollments.studentId })
      .from(classEnrollments)
      .where(
        and(
          eq(classEnrollments.classId, classId), // FIXED: was classEnrollments.c (typo) and courseOfferingId
          eq(classEnrollments.enrollmentStatus, 'active')
        )
      );

    const recipientIds = enrollments.map(e => e.studentId);
    
    if (recipientIds.length === 0) {
      return [];
    }
    
    return this.createBulkNotifications(recipientIds, {
      senderId,
      type,
      title,
      message,
      relatedClassId: classId, // CHANGED: was relatedCourseOfferingId
    });
  }

  // Notify student about invoice
  static async notifyInvoiceGenerated(
    studentId: string,
    invoiceId: string,
    invoiceNumber: string,
    amount: number
  ) {
    return this.createNotification({
      recipientId: studentId,
      type: 'invoice_generated',
      title: 'New Invoice',
      message: `Invoice ${invoiceNumber} for $${(amount / 100).toFixed(2)} has been generated and sent to your email.`,
      relatedInvoiceId: invoiceId,
    });
  }

  // Notify student about payment received
  static async notifyPaymentReceived(
    studentId: string,
    invoiceId: string,
    invoiceNumber: string,
    amount: number
  ) {
    return this.createNotification({
      recipientId: studentId,
      type: 'payment_received',
      title: 'Payment Received',
      message: `Your payment of $${(amount / 100).toFixed(2)} for invoice ${invoiceNumber} has been received. Thank you!`,
      relatedInvoiceId: invoiceId,
    });
  }

  // Notify student about overdue payment
  static async notifyPaymentOverdue(
    studentId: string,
    invoiceId: string,
    invoiceNumber: string,
    amount: number,
    dueDate: Date
  ) {
    return this.createNotification({
      recipientId: studentId,
      type: 'payment_overdue',
      title: 'Payment Overdue',
      message: `Invoice ${invoiceNumber} for $${(amount / 100).toFixed(2)} was due on ${dueDate.toLocaleDateString()}. Please make payment as soon as possible.`,
      relatedInvoiceId: invoiceId,
    });
  }

  // Get user's notifications
  static async getUserNotifications(userId: string, limit: number = 50) {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.recipientId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
  }

  // Get unread count
  static async getUnreadCount(userId: string): Promise<number> {
    try {
      // Use Drizzle's count function
      const result = await db
        .select({ count: count() })
        .from(notifications)
        .where(
          and(
            eq(notifications.recipientId, userId),
            eq(notifications.isRead, false)
          )
        );

      return result[0]?.count || 0;
    } catch (error) {
      console.error('Error in getUnreadCount:', error);
      // Fallback to manual count if the above fails
      const result = await db
        .select()
        .from(notifications)
        .where(
          and(
            eq(notifications.recipientId, userId),
            eq(notifications.isRead, false)
          )
        );

      return result.length;
    }
  }

  // Mark as read
  static async markAsRead(notificationId: string, userId: string) {
    const [updated] = await db
      .update(notifications)
      .set({ isRead: true })
      .where(
        and(
          eq(notifications.id, notificationId),
          eq(notifications.recipientId, userId)
        )
      )
      .returning();

    return updated;
  }

  // Mark all as read
  static async markAllAsRead(userId: string) {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(
        and(
          eq(notifications.recipientId, userId),
          eq(notifications.isRead, false)
        )
      );
  }
}