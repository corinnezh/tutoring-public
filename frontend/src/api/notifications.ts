import { ref } from 'vue';
import { apiClient } from './client';

interface Notification {
  id: string;
  recipientId: string;
  senderId?: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  relatedClassId?: string;
  relatedSessionId?: string;
  relatedInvoiceId?: string;
  createdAt: string;
}


interface BroadcastPayload {
  title: string;
  message: string;
}

export function useNotifications() {
  const notifications = ref<Notification[]>([]);
  const unreadCount = ref(0);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Fetch user's notifications
  const fetchNotifications = async () => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await apiClient.get('/notifications');
      notifications.value = response.data.notifications;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to fetch notifications';
      console.error('Error fetching notifications:', err);
    } finally {
      loading.value = false;
    }
  };

  // Fetch unread count
  const fetchUnreadCount = async () => {
    try {
      const response = await apiClient.get('/notifications/unread/count');
      unreadCount.value = response.data.count;
    } catch (err) {
      console.error('Error fetching unread count:', err);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId: string) => {
    try {
      await apiClient.patch(`/notifications/${notificationId}/read`);
      
      // Update local state
      const notification = notifications.value.find(n => n.id === notificationId);
      if (notification) {
        notification.isRead = true;
        unreadCount.value = Math.max(0, unreadCount.value - 1);
      }
    } catch (err) {
      console.error('Error marking notification as read:', err);
      throw err;
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      await apiClient.patch('/notifications/read-all');
      
      // Update local state
      notifications.value.forEach(n => n.isRead = true);
      unreadCount.value = 0;
    } catch (err) {
      console.error('Error marking all as read:', err);
      throw err;
    }
  };

  // Admin: Broadcast to students
  const broadcastToStudents = async (payload: BroadcastPayload) => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await apiClient.post('/admin/notifications/broadcast/students', payload);
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to send broadcast';
      console.error('Error broadcasting to students:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Admin: Broadcast to tutors
  const broadcastToTutors = async (payload: BroadcastPayload) => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await apiClient.post('/admin/notifications/broadcast/tutors', payload);
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to send broadcast';
      console.error('Error broadcasting to tutors:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Admin: Broadcast to all
  const broadcastToAll = async (payload: BroadcastPayload) => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await apiClient.post('/admin/notifications/broadcast/all', payload);
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to send broadcast';
      console.error('Error broadcasting to all:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };
  const notifyClass = async (classId: string, payload: BroadcastPayload) => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await apiClient.post(`/admin/notifications/class/${classId}`, payload);
      return response.data;
    } catch (err: any) {
      error.value = err.response?.data?.error || 'Failed to send notification';
      console.error('Error notifying class:', err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    notifications,
    unreadCount,
    loading,
    error,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    broadcastToStudents,
    broadcastToTutors,
    broadcastToAll,
    notifyClass,
  };
}