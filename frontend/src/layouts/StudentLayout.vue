<template>
  <div class="student-layout">
    <!-- Mobile overlay -->
    <div
      v-if="mobileMenuOpen"
      class="mobile-overlay"
      @click="closeMobileMenu"
    ></div>

    <StudentSidebar
      :enrolled-classes="activeEnrolledCourses"
      :selected-class-id="selectedClassId"
      :upcoming-classes="upcomingCourses"
      :unread-count="unreadCount"
      :is-mobile-open="mobileMenuOpen"
      @select-class="handleSelectCourse"
      @navigate-to-page="handleNavigateToPage"
      @update:collapsed="onSidebarCollapse"
      @close-mobile="closeMobileMenu"
    />

    <div class="layout-content">
      <!-- Top Header -->
      <header class="top-header">
        <div class="header-left">
          <button class="menu-btn" @click="toggleMobileMenu">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M3 12H21M3 6H21M3 18H21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
        <div class="header-actions">
          <button class="action-btn add-class-btn" @click="handleAddClasses">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Add Class</span>
          </button>
          <button class="action-btn notification-btn" @click="handleNotificationsClick">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span v-if="unreadCount > 0" class="notification-badge">{{ unreadCount }}</span>
          </button>
          <div class="user-menu">
            <div class="user-avatar">{{ userInitial }}</div>
          </div>
        </div>
      </header>

      <!-- Main Content Area -->
      <main class="layout-main">
        <router-view
          :loading="loading"
          :enrolled-courses="enrolledCourses"
          @refresh-data="loadData"
        />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, provide, computed, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { authApi } from '@/api/auth'
import { studentApi, type AvailableClass, type EnrolledClass } from '@/api/student'
import { useNotifications } from '@/api/notifications'
import StudentSidebar from '@/components/sidebars/StudentSidebar.vue'

const router = useRouter()
const route = useRoute()
const user = ref<any>(null)
const availableCourses = ref<AvailableClass[]>([])
const enrolledCourses = ref<EnrolledClass[]>([])
const loading = ref(false)
const sidebarCollapsed = ref(false)
const mobileMenuOpen = ref(false)

const {
  notifications,
  unreadCount,
  loading: notificationsLoading,
  fetchNotifications,
  fetchUnreadCount,
  markAsRead,
  markAllAsRead
} = useNotifications()

let notificationPollInterval: ReturnType<typeof setInterval> | null = null

const userInitial = computed(() => {
  if (user.value?.name) {
    return user.value.name.charAt(0).toUpperCase()
  }
  return 'S'
})

const upcomingCourses = computed(() => {
  if (!enrolledCourses.value) return []
  // ✅ FILTER: Only show active enrollments, exclude pending
  return enrolledCourses.value
    .filter(course => course.enrollmentStatus === 'active')
    .slice(0, 3)
})

const activeEnrolledCourses = computed(() => {
  if (!enrolledCourses.value) return []
  return enrolledCourses.value.filter(course => course.enrollmentStatus === 'active')
})

// ✅ NEW: Compute selected class ID from route
const selectedClassId = computed(() => {
  if (route.name === 'student-class-details' && route.params.id) {
    return route.params.id as string
  }
  return null
})

provide('studentData', {
  availableCourses,
  enrolledCourses,
  loading,
  loadData
})

onMounted(async () => {
  user.value = authApi.getCurrentUser()
  if (!user.value || user.value.role !== 'student') {
    router.push('/dashboard')
    return
  }

  await loadData()
  await fetchNotifications()
  await fetchUnreadCount()

  notificationPollInterval = setInterval(async () => {
    await fetchNotifications()
    await fetchUnreadCount()
  }, 30000)
})

onUnmounted(() => {
  if (notificationPollInterval) {
    clearInterval(notificationPollInterval)
  }
})

async function loadData() {
  loading.value = true
  try {
    const [available, enrolled] = await Promise.all([
      studentApi.getAvailableClasses(),
      studentApi.getEnrolledClasses()
    ])
    availableCourses.value = available
    enrolledCourses.value = enrolled
  } catch (error) {
    console.error('Failed to load data:', error)
  } finally {
    loading.value = false
  }
}

function onSidebarCollapse(collapsed: boolean) {
  sidebarCollapsed.value = collapsed
}

function toggleMobileMenu() {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

function closeMobileMenu() {
  mobileMenuOpen.value = false
}

function handleSelectCourse(course: EnrolledClass) {
  router.push(`/student/classes/${course.classId}`)
  closeMobileMenu()
}

function handleNavigateToPage(path: string) {
  router.push(path)
  closeMobileMenu()
}

function handleAddClasses() {
  router.push('/student/class-selection')
  closeMobileMenu()
}

function handleNotificationsClick() {
  router.push('/student/notifications')
  closeMobileMenu()
}
</script>

<!-- Keep all your existing styles -->

<style scoped>
.student-layout {
  display: flex;
  min-height: 100vh;
  background: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.layout-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: #ffffff;
}

/* Top Header */
.top-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 45px;
  background: #ffffff;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  background: rgba(0, 0, 0, 0.03);
  border-radius: 3px;
  min-width: 280px;
  cursor: pointer;
  transition: all 0.1s;
  border: 1px solid transparent;
}

.search-bar:hover {
  background: rgba(0, 0, 0, 0.05);
}

.search-bar:focus-within {
  background: #ffffff;
  border-color: rgba(0, 0, 0, 0.1);
  box-shadow: rgba(15, 15, 15, 0.1) 0px 0px 0px 1px;
}

.search-icon {
  width: 14px;
  height: 14px;
  color: rgba(0, 0, 0, 0.4);
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 13px;
  color: #37352f;
  outline: none;
}

.search-input::placeholder {
  color: rgba(0, 0, 0, 0.4);
}

.search-shortcut {
  display: flex;
  align-items: center;
  gap: 2px;
}

.search-shortcut span {
  padding: 2px 5px;
  background: rgba(0, 0, 0, 0.08);
  border-radius: 2px;
  font-size: 11px;
  color: rgba(0, 0, 0, 0.5);
  font-weight: 500;
}

.menu-btn {
  display: none;
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  border-radius: 4px;
  cursor: pointer;
  color: #91918e;
  padding: 4px;
}

.menu-btn:hover {
  background: #f0f0f0;
}

.menu-btn svg {
  width: 100%;
  height: 100%;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border: none;
  background: transparent;
  border-radius: 3px;
  cursor: pointer;
  color: rgba(0, 0, 0, 0.5);
  font-size: 13px;
  font-weight: 400;
  transition: all 0.1s;
  position: relative;
}

.action-btn:hover {
  background: rgba(0, 0, 0, 0.04);
  color: #37352f;
}

.action-btn svg {
  width: 16px;
  height: 16px;
}

.add-class-btn:hover {
  background: rgba(168, 87, 81, 0.1);
  color: #a85751;
}

.notification-btn {
  position: relative;
}

.notification-badge {
  position: absolute;
  top: 0;
  right: 2px;
  background: #eb5757;
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 10px;
  min-width: 16px;
  text-align: center;
  line-height: 1.4;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.1s;
}

.user-menu:hover {
  background: rgba(0, 0, 0, 0.04);
}

.user-avatar {
  width: 24px;
  height: 24px;
  border-radius: 3px;
  background: linear-gradient(135deg, #a85751 0%, #c4736e 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 500;
}

/* Main Content */
.layout-main {
  flex: 1;
  padding: 0 48px;
  overflow-y: auto;
}

/* Scrollbar styling */
.layout-main::-webkit-scrollbar {
  width: 8px;
}

.layout-main::-webkit-scrollbar-track {
  background: transparent;
}

.layout-main::-webkit-scrollbar-thumb {
  background: #e0e0e0;
  border-radius: 4px;
}

.layout-main::-webkit-scrollbar-thumb:hover {
  background: #c0c0c0;
}

@media (max-width: 1024px) {
  .layout-main {
    padding: 0 32px;
  }
}

/* Mobile Overlay */
.mobile-overlay {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 99;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Tablet breakpoint */
@media (max-width: 1024px) {
  .layout-main {
    padding: 0 32px;
  }
}

/* Small tablet / large phone */
@media (max-width: 768px) {
  .student-layout {
    flex-direction: column;
  }

  .mobile-overlay {
    display: block;
  }

  .menu-btn {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .top-header {
    padding: 0 16px;
    height: 56px;
  }

  .search-bar {
    min-width: auto;
    flex: 1;
    max-width: 200px;
  }

  .search-shortcut {
    display: none;
  }

  .add-class-btn span {
    display: none;
  }

  .layout-main {
    padding: 0 16px;
    padding-bottom: 16px;
  }

  .header-actions {
    gap: 4px;
  }

  .action-btn {
    padding: 8px;
  }
}

/* Phone breakpoint */
@media (max-width: 480px) {
  .top-header {
    padding: 0 12px;
  }

  .search-bar {
    max-width: 140px;
    padding: 6px 8px;
  }

  .search-input {
    font-size: 14px;
  }

  .layout-main {
    padding: 0 12px;
    padding-bottom: 12px;
  }

  .user-avatar {
    width: 28px;
    height: 28px;
    font-size: 13px;
  }
}

/* Small phone breakpoint */
@media (max-width: 360px) {
  .top-header {
    padding: 0 8px;
    gap: 4px;
  }

  .search-bar {
    max-width: 120px;
  }

  .layout-main {
    padding: 0 8px;
  }

  .header-left {
    gap: 8px;
  }
}
</style>
