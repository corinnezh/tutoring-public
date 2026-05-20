<template>
  <div class="admin-layout">
    <!-- Mobile overlay -->
    <div
      v-if="mobileMenuOpen"
      class="mobile-overlay"
      @click="closeMobileMenu"
    ></div>

    <AdminSidebar
      :is-mobile-open="mobileMenuOpen"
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
          <button @click="showBroadcastModal = true" class="action-btn broadcast-btn">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 9L4 12L6 15H8L16 19V5L8 9H6Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M6 15V18C6 19 5 20 4 20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M19 9L21 8M19 12H21M19 15L21 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <span>Notify</span>
          </button>
          <NotificationBell />
          <div class="user-menu">
            <div class="user-avatar">A</div>
          </div>
        </div>
      </header>

      <!-- Broadcast Modal -->
      <BroadcastNotificationModal :is-open="showBroadcastModal" @close="showBroadcastModal = false" />

      <!-- Main Content Area -->
      <main class="layout-main">
        <router-view
          :students="students"
          :pending-tutors="pendingTutors"
          :pending-enrollments="pendingEnrollments"
          :all-tutors="allTutors"
          :active-tutors="activeTutors"
          :all-students="students"
          :all-classes="allClasses"
          :loading="loading"
          @refresh-data="loadData"
        />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, provide } from 'vue'
import { useRouter } from 'vue-router'
import { authApi } from '@/api/auth'
import { adminApi, type Student, type Class, type PendingEnrollment } from '@/api/admin'
import AdminSidebar from '@/components/sidebars/AdminSidebar.vue'
import NotificationBell from '@/components/NotificationBell.vue'
import BroadcastNotificationModal from '@/components/BroadcastNotificationModal.vue'

const router = useRouter()
const user = ref<any>(null)
const students = ref<Student[]>([])
const pendingTutors = ref<any[]>([])
const pendingEnrollments = ref<PendingEnrollment[]>([])
const allTutors = ref<any[]>([])
const activeTutors = ref<any[]>([])
const allClasses = ref<Class[]>([])
const loading = ref(false)
const showBroadcastModal = ref(false)
const sidebarCollapsed = ref(false)
const mobileMenuOpen = ref(false)

// Provide data to all child components
provide('adminData', {
  students,
  pendingTutors,
  pendingEnrollments,
  allTutors,
  activeTutors,
  loadData
})

function onSidebarCollapse(collapsed: boolean) {
  sidebarCollapsed.value = collapsed
}

function toggleMobileMenu() {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

function closeMobileMenu() {
  mobileMenuOpen.value = false
}

onMounted(async () => {
  user.value = authApi.getCurrentUser()
  if (!user.value || user.value.role !== 'admin') {
    router.push('/dashboard')
    return
  }

  await loadData()
})

async function loadData() {
  loading.value = true
  try {
    const [studentsData, tutorsData, activeTutorsData, pendingData, data, pendingEnrollmentsData] = await Promise.all([
      adminApi.getStudents(),
      adminApi.getAllTutors(),
      adminApi.getActiveTutors(),
      adminApi.getPendingTutors(),
      adminApi.getAllClasses(),
      adminApi.getPendingEnrollments()
    ])

    students.value = studentsData.students || []
    allTutors.value = tutorsData.tutors || []
    activeTutors.value = activeTutorsData.tutors || []
    pendingTutors.value = pendingData.tutors || []
    allClasses.value = data || []
    pendingEnrollments.value = pendingEnrollmentsData.pendingEnrollments || []
  } catch (error) {
    console.error('Failed to load admin data:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.admin-layout {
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
}

.action-btn:hover {
  background: rgba(0, 0, 0, 0.04);
  color: #37352f;
}

.action-btn svg {
  width: 16px;
  height: 16px;
}

.broadcast-btn:hover {
  background: #82312d1a;
  color: #82312d;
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
  background: #82312d;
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
  .admin-layout {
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

  .broadcast-btn span {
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
