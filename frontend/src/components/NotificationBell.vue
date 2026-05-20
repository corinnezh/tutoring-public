<template>
  <div class="notification-bell" ref="bellRef">
    <!-- Bell Icon Button -->
    <button @click="toggleDropdown" class="bell-button" aria-label="Notifications">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke-width="1.5"
        stroke="currentColor"
        class="bell-icon"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
        />
      </svg>
      <!-- Red dot for unread notifications -->
      <span v-if="unreadCount > 0" class="unread-badge">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
    </button>

    <!-- Notification Dropdown -->
    <transition name="dropdown">
      <div v-if="isOpen" class="notification-dropdown">
        <!-- Header -->
        <div class="dropdown-header">
          <h3>Notifications</h3>
          <button
            v-if="unreadCount > 0"
            @click="handleMarkAllRead"
            class="mark-all-read-btn"
            :disabled="markingAllRead"
          >
            {{ markingAllRead ? 'Marking...' : 'Mark all read' }}
          </button>
        </div>

        <!-- Notifications List -->
        <div class="notifications-list">
          <div v-if="loading" class="loading-state">
            <div class="spinner"></div>
            <p>Loading notifications...</p>
          </div>

          <div v-else-if="error" class="error-state">
            <p>Failed to load notifications</p>
            <button @click="loadNotifications" class="retry-btn">Retry</button>
          </div>

          <div v-else-if="notifications.length === 0" class="empty-state">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.5"
              stroke="currentColor"
              class="empty-icon"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M9.143 17.082a24.248 24.248 0 003.844.148m-3.844-.148a23.856 23.856 0 01-5.455-1.31 8.964 8.964 0 002.3-5.542m3.155 6.852a3 3 0 005.667 1.97m1.965-2.277L21 21m-4.225-4.225a23.81 23.81 0 003.536-1.003A8.967 8.967 0 0118 9.75V9A6 6 0 006.53 6.53m10.245 10.245L6.53 6.53M3 3l3.53 3.53"
              />
            </svg>
            <p>No notifications yet</p>
          </div>

          <div v-else class="notification-items">
            <div
              v-for="notification in displayedNotifications"
              :key="notification.id"
              @click="handleNotificationClick(notification)"
              class="notification-item"
              :class="{ unread: !notification.isRead }"
            >
              <div class="notification-icon" :class="getNotificationType(notification.type).color">
                <component :is="getNotificationType(notification.type).icon" />
              </div>
              <div class="notification-content">
                <div class="notification-header-row">
                  <h4 class="notification-title">{{ notification.title }}</h4>
                  <span class="notification-time">{{ formatTime(notification.createdAt) }}</span>
                </div>
                <p class="notification-message">{{ notification.message }}</p>
              </div>
              <div v-if="!notification.isRead" class="unread-dot"></div>
            </div>

            <!-- View All Link -->
            <router-link :to="notificationsRoute" class="view-all-link" @click="closeDropdown">
              View all notifications
            </router-link>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useNotifications } from '../api/notifications'
import { authApi } from '../api/auth'
import { formatDistanceToNow } from 'date-fns'

const {
  notifications,
  unreadCount,
  loading,
  error,
  fetchNotifications,
  fetchUnreadCount,
  markAsRead,
  markAllAsRead,
} = useNotifications()

const isOpen = ref(false)
const bellRef = ref<HTMLElement>()
const markingAllRead = ref(false)
const pollInterval = ref<number>()

// Show only first 5 notifications in dropdown
const displayedNotifications = computed(() => notifications.value.slice(0, 5))

// Get the correct notifications route based on user role
const notificationsRoute = computed(() => {
  const user = authApi.getCurrentUser()
  if (user?.role === 'admin') {
    return '/admin/notifications'
  } else if (user?.role === 'tutor') {
    return '/tutor/notifications'
  } else {
    return '/student/notifications'
  }
})

const toggleDropdown = async () => {
  isOpen.value = !isOpen.value
  if (isOpen.value && notifications.value.length === 0) {
    await loadNotifications()
  }
}

const closeDropdown = () => {
  isOpen.value = false
}

const loadNotifications = async () => {
  await fetchNotifications()
  await fetchUnreadCount()
}

const handleNotificationClick = async (notification: any) => {
  if (!notification.isRead) {
    await markAsRead(notification.id)
    // Refresh unread count after marking as read
    await fetchUnreadCount()
  }
  // Don't close dropdown, let user continue browsing notifications
}

const handleMarkAllRead = async () => {
  markingAllRead.value = true
  try {
    await markAllAsRead()
    await loadNotifications()
  } finally {
    markingAllRead.value = false
  }
}

const formatTime = (timestamp: string) => {
  try {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true })
  } catch {
    return 'Just now'
  }
}

const getNotificationType = (type: string) => {
  const types: Record<string, { icon: string; color: string }> = {
    enrollment_approved: { icon: 'CheckCircleIcon', color: 'success' },
    enrollment_rejected: { icon: 'XCircleIcon', color: 'error' },
    class_cancelled: { icon: 'ExclamationTriangleIcon', color: 'warning' },
    class_rescheduled: { icon: 'ClockIcon', color: 'info' },
    new_resource: { icon: 'DocumentIcon', color: 'info' },
    new_task: { icon: 'ClipboardIcon', color: 'primary' },
    task_due_soon: { icon: 'BellAlertIcon', color: 'warning' },
    admin_broadcast: { icon: 'MegaphoneIcon', color: 'primary' },
    session_reminder: { icon: 'CalendarIcon', color: 'info' },
  }
  return types[type] || { icon: 'BellIcon', color: 'info' }
}

// Close dropdown when clicking outside
const handleClickOutside = (event: MouseEvent) => {
  if (bellRef.value && !bellRef.value.contains(event.target as Node)) {
    closeDropdown()
  }
}

// Poll for new notifications every 30 seconds
const startPolling = () => {
  pollInterval.value = window.setInterval(() => {
    fetchUnreadCount()
    if (isOpen.value) {
      fetchNotifications()
    }
  }, 30000) // 30 seconds
}

const stopPolling = () => {
  if (pollInterval.value) {
    clearInterval(pollInterval.value)
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  fetchUnreadCount() // Initial load of unread count
  startPolling()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  stopPolling()
})

// Simple icon components
const CheckCircleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd" /></svg>`,
}

const XCircleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clip-rule="evenodd" /></svg>`,
}

const ExclamationTriangleIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" /></svg>`,
}

const ClockIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clip-rule="evenodd" /></svg>`,
}

const DocumentIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4.5 2A1.5 1.5 0 003 3.5v13A1.5 1.5 0 004.5 18h11a1.5 1.5 0 001.5-1.5V7.621a1.5 1.5 0 00-.44-1.06l-4.12-4.122A1.5 1.5 0 0011.378 2H4.5zm2.25 8.5a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5zm0 3a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5z" clip-rule="evenodd" /></svg>`,
}

const ClipboardIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M15.988 3.012A2.25 2.25 0 0118 5.25v6.5A2.25 2.25 0 0115.75 14H13.5V7A2.5 2.5 0 0011 4.5H8.128a2.252 2.252 0 011.884-1.488A2.25 2.25 0 0112.25 1h1.5a2.25 2.25 0 012.238 2.012zM11.5 3.25a.75.75 0 01.75-.75h1.5a.75.75 0 01.75.75v.25h-3v-.25z" clip-rule="evenodd" /><path fill-rule="evenodd" d="M2 7a1 1 0 011-1h8a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V7zm2 3.25a.75.75 0 01.75-.75h4.5a.75.75 0 010 1.5h-4.5a.75.75 0 01-.75-.75zm0 3.5a.75.75 0 01.75-.75h4.5a.75.75 0 010 1.5h-4.5a.75.75 0 01-.75-.75z" clip-rule="evenodd" /></svg>`,
}

const BellAlertIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 2a6 6 0 00-6 6c0 1.887-.454 3.665-1.257 5.234a.75.75 0 00.515 1.076 32.91 32.91 0 003.256.508 3.5 3.5 0 006.972 0 32.903 32.903 0 003.256-.508.75.75 0 00.515-1.076A11.448 11.448 0 0116 8a6 6 0 00-6-6zM8.05 14.943a33.54 33.54 0 003.9 0 2 2 0 01-3.9 0zM14 4a.75.75 0 01.75.75v2.5a.75.75 0 01-1.5 0v-2.5A.75.75 0 0114 4z" clip-rule="evenodd" /></svg>`,
}

const MegaphoneIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M13.92 3.845a19.361 19.361 0 01-6.3 1.98C6.765 5.942 5.89 6 5 6a4 4 0 00-.504 7.969 15.974 15.974 0 001.271 3.341c.397.77 1.342 1.076 2.124.65l.333-.183c.736-.403 1.055-1.314.648-2.054-.038-.07-.075-.14-.11-.209a.75.75 0 00-.294-.302 2.5 2.5 0 110-4.424.75.75 0 00.293-.302c.036-.07.073-.14.111-.21.407-.74.088-1.65-.648-2.053l-.333-.183c-.782-.427-1.727-.12-2.125.65a15.973 15.973 0 00-1.27 3.342A4.001 4.001 0 005 6c.89 0 1.766-.057 2.62-.175a19.361 19.361 0 006.3-1.98l.052-.028c1.39-.744 3.028.558 3.028 2.093v8.18c0 1.535-1.639 2.837-3.028 2.093l-.052-.028z" /></svg>`,
}

const CalendarIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z" clip-rule="evenodd" /></svg>`,
}

const BellIcon = {
  template: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 2a6 6 0 00-6 6c0 1.887-.454 3.665-1.257 5.234a.75.75 0 00.515 1.076 32.594 32.594 0 003.256.508 3.5 3.5 0 006.972 0 32.903 32.903 0 003.256-.508.75.75 0 00.515-1.076A11.448 11.448 0 0116 8a6 6 0 00-6-6zM8.05 14.943a33.54 33.54 0 003.9 0 2 2 0 01-3.9 0z" clip-rule="evenodd" /></svg>`,
}
</script>

<style scoped>
.notification-bell {
  position: relative;
}

.bell-button {
  position: relative;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 6px;
  border-radius: 3px;
  transition: background-color 0.1s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bell-button:hover {
  background-color: rgba(0, 0, 0, 0.04);
}

.bell-icon {
  width: 18px;
  height: 18px;
  color: rgba(0, 0, 0, 0.6);
}

.unread-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  background-color: #eb5757;
  color: white;
  border-radius: 10px;
  padding: 1px 5px;
  font-size: 10px;
  font-weight: 500;
  min-width: 16px;
  text-align: center;
  line-height: 1.4;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.notification-dropdown {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  width: 380px;
  max-height: 560px;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 3px;
  box-shadow: rgba(15, 15, 15, 0.03) 0px 0px 0px 1px, rgba(15, 15, 15, 0.1) 0px 3px 6px, rgba(15, 15, 15, 0.2) 0px 9px 24px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  background: rgba(0, 0, 0, 0.01);
}

.dropdown-header h3 {
  font-size: 14px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.9);
  margin: 0;
  letter-spacing: -0.1px;
}

.mark-all-read-btn {
  background: transparent;
  border: none;
  color: rgba(0, 0, 0, 0.65);
  font-size: 13px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 3px;
  transition: all 0.1s ease;
  font-weight: 400;
}

.mark-all-read-btn:hover:not(:disabled) {
  background-color: rgba(0, 0, 0, 0.04);
  color: rgba(0, 0, 0, 0.9);
}

.mark-all-read-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.notifications-list {
  flex: 1;
  overflow-y: auto;
  max-height: 480px;
  scrollbar-width: thin;
  scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
}

.notifications-list::-webkit-scrollbar {
  width: 6px;
}

.notifications-list::-webkit-scrollbar-track {
  background: transparent;
}

.notifications-list::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

.notifications-list::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.3);
}

.loading-state,
.error-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 20px;
  color: rgba(0, 0, 0, 0.4);
}

.loading-state p,
.error-state p,
.empty-state p {
  font-size: 13px;
  margin: 12px 0 0 0;
  color: rgba(0, 0, 0, 0.5);
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(0, 0, 0, 0.08);
  border-top-color: rgba(0, 0, 0, 0.4);
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.empty-icon {
  width: 40px;
  height: 40px;
  color: rgba(0, 0, 0, 0.2);
  opacity: 0.6;
}

.retry-btn {
  margin-top: 16px;
  padding: 6px 12px;
  background-color: rgba(0, 0, 0, 0.05);
  color: rgba(0, 0, 0, 0.7);
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 3px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 400;
  transition: all 0.1s ease;
}

.retry-btn:hover {
  background-color: rgba(0, 0, 0, 0.08);
  border-color: rgba(0, 0, 0, 0.12);
}

.notification-items {
  display: flex;
  flex-direction: column;
}

.notification-item {
  display: flex;
  gap: 12px;
  padding: 12px 14px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
  cursor: pointer;
  transition: background-color 0.1s ease;
  position: relative;
}

.notification-item:last-of-type {
  border-bottom: none;
}

.notification-item:hover {
  background-color: rgba(0, 0, 0, 0.02);
}

.notification-item.unread {
  background-color: rgba(55, 53, 47, 0.03);
}

.notification-item.unread::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background-color: #eb5757;
}

.notification-icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.06);
}

.notification-icon svg {
  width: 16px;
  height: 16px;
  color: rgba(0, 0, 0, 0.7);
}

.notification-icon.success {
  background-color: rgba(16, 185, 129, 0.1);
}

.notification-icon.success svg {
  color: #10b981;
}

.notification-icon.error {
  background-color: rgba(239, 68, 68, 0.1);
}

.notification-icon.error svg {
  color: #ef4444;
}

.notification-icon.warning {
  background-color: rgba(245, 158, 11, 0.1);
}

.notification-icon.warning svg {
  color: #f59e0b;
}

.notification-icon.info {
  background-color: rgba(59, 130, 246, 0.1);
}

.notification-icon.info svg {
  color: #3b82f6;
}

.notification-icon.primary {
  background-color: rgba(99, 102, 241, 0.1);
}

.notification-icon.primary svg {
  color: #6366f1;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 4px;
}

.notification-title {
  font-size: 14px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.9);
  margin: 0;
  flex: 1;
  line-height: 1.4;
  letter-spacing: -0.1px;
}

.notification-time {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
  white-space: nowrap;
  font-weight: 400;
}

.notification-message {
  font-size: 13px;
  color: rgba(0, 0, 0, 0.65);
  margin: 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-weight: 400;
}

.unread-dot {
  flex-shrink: 0;
  width: 6px;
  height: 6px;
  background-color: #eb5757;
  border-radius: 50%;
  margin-top: 8px;
}

.view-all-link {
  display: block;
  text-align: center;
  padding: 10px;
  color: rgba(0, 0, 0, 0.65);
  font-size: 13px;
  font-weight: 400;
  text-decoration: none;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  transition: all 0.1s ease;
  background: rgba(0, 0, 0, 0.01);
}

.view-all-link:hover {
  background-color: rgba(0, 0, 0, 0.02);
  color: rgba(0, 0, 0, 0.9);
}

/* Dropdown animation */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}
</style>
