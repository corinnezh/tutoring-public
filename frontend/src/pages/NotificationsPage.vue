<template>
  <div class="notifications-page">
    <div class="page-header">
      <h1 class="page-title">Notifications</h1>
      <button 
        v-if="unreadCount > 0"
        @click="handleMarkAllAsRead" 
        class="btn btn-outline"
        :disabled="loading"
      >
        Mark all as read
      </button>
    </div>

    <div v-if="loading && notifications.length === 0" class="loading-container">
      <div class="spinner"></div>
      <p>Loading notifications...</p>
    </div>

    <div v-else-if="notifications.length === 0" class="empty-state">
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="64" 
        height="64" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        stroke-width="2"
      >
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
        <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
      </svg>
      <h2>No notifications yet</h2>
      <p>When you receive notifications, they'll appear here</p>
    </div>

    <div v-else class="notifications-container">
      <div
        v-for="notification in notifications"
        :key="notification.id"
        class="notification-card"
        :class="{ unread: !notification.isRead }"
      >
        <div class="notification-header">
          <div class="notification-type-badge" :class="getTypeBadgeClass(notification.type)">
            {{ formatType(notification.type) }}
          </div>
          <span class="notification-time">{{ formatTime(notification.createdAt) }}</span>
        </div>

        <div class="notification-body">
          <h3>{{ notification.title }}</h3>
          <p>{{ notification.message }}</p>
        </div>

        <div class="notification-footer">
          <button 
            v-if="!notification.isRead"
            @click="handleMarkAsRead(notification.id)"
            class="btn-mark-read"
          >
            Mark as read
          </button>
          <span v-else class="read-status">Read</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useNotifications } from '@/api/notifications';
import { formatDistanceToNow, format } from 'date-fns';

const { 
  notifications, 
  unreadCount,
  loading, 
  fetchNotifications, 
  markAsRead,
  markAllAsRead 
} = useNotifications();

const handleMarkAsRead = async (notificationId: string) => {
  await markAsRead(notificationId);
};

const handleMarkAllAsRead = async () => {
  await markAllAsRead();
};

const formatTime = (timestamp: string) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 24) {
    return formatDistanceToNow(date, { addSuffix: true });
  } else {
    return format(date, 'MMM d, yyyy');
  }
};

const formatType = (type: string) => {
  const typeMap: Record<string, string> = {
    enrollment_approved: 'Enrollment Approved',
    enrollment_rejected: 'Enrollment Rejected',
    class_cancelled: 'Class Cancelled',
    class_rescheduled: 'Class Rescheduled',
    new_resource: 'New Resource',
    new_task: 'New Task',
    task_due_soon: 'Task Due Soon',
    admin_broadcast: 'Announcement',
    session_reminder: 'Session Reminder'
  };
  return typeMap[type] || 'Notification';
};

const getTypeBadgeClass = (type: string) => {
  const classMap: Record<string, string> = {
    enrollment_approved: 'badge-success',
    enrollment_rejected: 'badge-error',
    class_cancelled: 'badge-warning',
    class_rescheduled: 'badge-info',
    new_resource: 'badge-info',
    new_task: 'badge-primary',
    task_due_soon: 'badge-warning',
    admin_broadcast: 'badge-primary',
    session_reminder: 'badge-info'
  };
  return classMap[type] || 'badge-default';
};

onMounted(() => {
  fetchNotifications();
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

.notifications-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.page-title {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 36px;
  font-weight: 600;
  color: #37352f;
  letter-spacing: -1.8px;
  margin: 0 0 4px 0;
  line-height: 1.2;
}

.btn {
  padding: 10px 20px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: 'Inter', sans-serif;
}

.btn-outline {
  background: white;
  border: 1px solid #c4736e;
  color: #83322e;
}

.btn-outline:hover:not(:disabled) {
  background: rgba(131, 50, 46, 0.1);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loading-container,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #727272;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #eff2f7;
  border-top: 3px solid #c4736e;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state svg {
  margin-bottom: 16px;
  color: #c4736e;
  opacity: 0.5;
}

.empty-state h2 {
  margin: 0 0 8px 0;
  color: black;
  font-size: 18px;
  font-weight: 600;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

.notifications-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notification-card {
  background: #eff2f7;
  border-radius: 12px;
  padding: 20px;
  transition: all 0.15s ease;
}

.notification-card.unread {
  border-left: 3px solid #c4736e;
  background: rgba(196, 115, 110, 0.12);
}

.notification-card:hover {
  background: #e5e9f0;
}

.notification-card.unread:hover {
  background: rgba(196, 115, 110, 0.18);
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.notification-type-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: -0.3px;
}

.badge-success {
  background: rgba(76, 175, 80, 0.15);
  color: #2e7d32;
}

.badge-error {
  background: rgba(198, 40, 40, 0.15);
  color: #c62828;
}

.badge-warning {
  background: rgba(239, 108, 0, 0.15);
  color: #ef6c00;
}

.badge-info {
  background: rgba(25, 118, 210, 0.15);
  color: #1976d2;
}

.badge-primary {
  background: rgba(196, 115, 110, 0.2);
  color: #83322e;
}

.badge-default {
  background: rgba(0, 0, 0, 0.08);
  color: #727272;
}

.notification-time {
  font-size: 13px;
  color: #727272;
  font-weight: 500;
}

.notification-body h3 {
  margin: 0 0 6px 0;
  color: black;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.3px;
}

.notification-body p {
  margin: 0;
  color: #727272;
  line-height: 1.5;
  font-size: 14px;
}

.notification-footer {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.btn-mark-read {
  background: white;
  border: 1px solid #c4736e;
  color: #83322e;
  padding: 8px 16px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: 'Inter', sans-serif;
}

.btn-mark-read:hover {
  background: rgba(131, 50, 46, 0.8);
  border-color: rgba(131, 50, 46, 0.8);
  color: white;
}

.read-status {
  color: #727272;
  font-size: 13px;
  font-weight: 500;
}

@media (max-width: 768px) {
  .notifications-page {
    padding: 20px 0;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .page-title {
    font-size: 28px;
  }

  .notification-card {
    padding: 16px;
  }

  .notification-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>