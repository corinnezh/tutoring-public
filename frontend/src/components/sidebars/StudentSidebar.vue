<template>
  <aside class="sidebar" :class="{ collapsed: isCollapsed, 'mobile-open': isMobileOpen }">
    <!-- Header with workspace name -->
    <div class="sidebar-header">
      <div class="workspace-selector" @click="isCollapsed && toggleCollapse()">
        <div class="workspace-icon">
          <img src="/logo.png" alt="Ryse Academy" class="workspace-img" />
        </div>
        <template v-if="!isCollapsed">
          <span class="workspace-name">Ryse Academy</span>
          <svg class="chevron" viewBox="0 0 24 24" fill="none">
            <path d="M6 9L12 15L18 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </template>
        <button v-if="isCollapsed" class="expand-btn" @click.stop="toggleCollapse" title="Expand sidebar">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
      <button v-if="!isCollapsed" class="collapse-btn" @click="toggleCollapse" title="Collapse sidebar">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M11 19L4 12L11 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M4 12H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>

    <nav class="sidebar-nav">
      <!-- Main Navigation -->
      <div class="nav-main">
        <div class="nav-item" :class="{ active: !selectedClassId && isActive('/student/class-selection') }" @click="navigateToPage('/student/class-selection')">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span v-if="!isCollapsed" class="nav-label">Browse Classes</span>
        </div>

        <div class="nav-item" :class="{ active: !selectedClassId && isActive('/student/notifications') }" @click="navigateToPage('/student/notifications')">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
            <path d="M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span v-if="!isCollapsed" class="nav-label">Notifications</span>
          <span v-if="!isCollapsed && unreadCount && unreadCount > 0" class="badge">{{ unreadCount }}</span>
        </div>

        <!-- Divider -->
        <div class="nav-divider"></div>

        <!-- Section Label -->
        <div v-if="!isCollapsed" class="nav-section-label">My Classes</div>

        <!-- Enrolled Classes List -->
        <template v-if="enrolledClasses && enrolledClasses.length > 0">
          <div
            v-for="cls in enrolledClasses"
            :key="cls.classId"
            class="nav-item class-item"
            :class="{ active: isClassActive(cls.classId) }"
            @click="selectClass(cls)"
          >
            <div class="class-icon" :class="getSubjectColorClass(cls.subjectName)">
              <svg v-if="cls.subjectName.toLowerCase().includes('physics')" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" fill="none"/>
                <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" fill="none" transform="rotate(60 12 12)"/>
                <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" fill="none" transform="rotate(120 12 12)"/>
              </svg>
              <svg v-else-if="cls.subjectName.toLowerCase().includes('math')" viewBox="0 0 24 24" fill="none">
                <path d="M4 12h16M12 4v16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M7 7l10 10M17 7l-10 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
              </svg>
              <svg v-else-if="cls.subjectName.toLowerCase().includes('chemistry')" viewBox="0 0 24 24" fill="none">
                <path d="M9 3h6v5l4 9a2 2 0 01-2 3H7a2 2 0 01-2-3l4-9V3z" stroke="currentColor" stroke-width="2" fill="none"/>
                <path d="M9 3h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
              <svg v-else-if="cls.subjectName.toLowerCase().includes('biology')" viewBox="0 0 24 24" fill="none">
                <path d="M12 3c0 0-5 4-5 9s5 9 5 9" stroke="currentColor" stroke-width="2" fill="none"/>
                <path d="M12 3c0 0 5 4 5 9s-5 9-5 9" stroke="currentColor" stroke-width="2" fill="none"/>
                <path d="M8 9h8M8 12h8M8 15h8" stroke="currentColor" stroke-width="1.5" opacity="0.5"/>
              </svg>
              <svg v-else-if="cls.subjectName.toLowerCase().includes('english')" viewBox="0 0 24 24" fill="none">
                <path d="M4 4h12a2 2 0 012 2v12a2 2 0 01-2 2H4V4z" stroke="currentColor" stroke-width="2" fill="none"/>
                <path d="M4 4c2 0 3 1 3 3v13" stroke="currentColor" stroke-width="2"/>
                <path d="M9 9h5M9 12h4M9 15h3" stroke="currentColor" stroke-width="1.5" opacity="0.5"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none">
                <path d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M6.5 2H20V22H6.5C5.83696 22 5.20107 21.7366 4.73223 21.2678C4.26339 20.7989 4 20.163 4 19.5V4.5C4 3.83696 4.26339 3.20107 4.73223 2.73223C5.20107 2.26339 5.83696 2 6.5 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <template v-if="!isCollapsed">
              <span class="nav-label">{{ cls.yearLevel }} {{ cls.subjectName }}</span>
              <span v-if="cls.enrollmentStatus === 'pending'" class="badge pending">Pending</span>
            </template>
          </div>
        </template>

        <div v-else-if="!isCollapsed" class="empty-state">
          <p>No classes enrolled</p>
          <button class="add-class-btn" @click="navigateToPage('/student/class-selection')">
            Browse Classes
          </button>
        </div>

        <!-- Divider -->
        <div class="nav-divider"></div>

        <!-- Upcoming Classes Section -->
        <div v-if="!isCollapsed" class="nav-section-label">
          <span>Upcoming</span>
          <span class="section-date">{{ todayFormatted }}</span>
        </div>

        <template v-if="!isCollapsed && upcomingClasses && upcomingClasses.length > 0">
          <div
            v-for="cls in upcomingClasses"
            :key="'upcoming-' + cls.classId"
            class="upcoming-item"
            @click="selectClass(cls)"
          >
            <div class="upcoming-time">{{ formatUpcomingTime(cls.startTime) }}</div>
            <div class="upcoming-details">
              <span class="upcoming-subject">{{ cls.yearLevel }} {{ cls.subjectName }}</span>
              <span class="upcoming-tutor">{{ cls.tutorName }}</span>
            </div>
          </div>
        </template>

        <div v-else-if="!isCollapsed" class="empty-upcoming">
          <span>No classes scheduled</span>
        </div>
      </div>

      <!-- Bottom Section -->
      <div class="nav-bottom">
        <div class="nav-item" :class="{ active: !selectedClassId && isActive('/student/locate') }" @click="navigateToPage('/student/locate')">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="2"/>
          </svg>
          <span v-if="!isCollapsed" class="nav-label">Locate Ryse Academy</span>
        </div>

        <div class="nav-item" :class="{ active: !selectedClassId && isActive('/student/settings') }" @click="navigateToPage('/student/settings')">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
            <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M19.4 15C19.2669 15.3016 19.2272 15.6362 19.286 15.9606C19.3448 16.285 19.4995 16.5843 19.73 16.82L19.79 16.88C19.976 17.0657 20.1235 17.2863 20.2241 17.5291C20.3248 17.7719 20.3766 18.0322 20.3766 18.295C20.3766 18.5578 20.3248 18.8181 20.2241 19.0609C20.1235 19.3037 19.976 19.5243 19.79 19.71C19.6043 19.896 19.3837 20.0435 19.1409 20.1441C18.8981 20.2448 18.6378 20.2966 18.375 20.2966C18.1122 20.2966 17.8519 20.2448 17.6091 20.1441C17.3663 20.0435 17.1457 19.896 16.96 19.71L16.9 19.65C16.6643 19.4195 16.365 19.2648 16.0406 19.206C15.7162 19.1472 15.3816 19.1869 15.08 19.32C14.7842 19.4468 14.532 19.6572 14.3543 19.9255C14.1766 20.1938 14.0813 20.5082 14.08 20.83V21C14.08 21.5304 13.8693 22.0391 13.4942 22.4142C13.1191 22.7893 12.6104 23 12.08 23C11.5496 23 11.0409 22.7893 10.6658 22.4142C10.2907 22.0391 10.08 21.5304 10.08 21V20.91C10.0723 20.579 9.96512 20.258 9.77251 19.9887C9.5799 19.7194 9.31074 19.5143 9 19.4C8.69838 19.2669 8.36381 19.2272 8.03941 19.286C7.71502 19.3448 7.41568 19.4995 7.18 19.73L7.12 19.79C6.93425 19.976 6.71368 20.1235 6.47088 20.2241C6.22808 20.3248 5.96783 20.3766 5.705 20.3766C5.44217 20.3766 5.18192 20.3248 4.93912 20.2241C4.69632 20.1235 4.47575 19.896 4.29 19.79C4.10405 19.6043 3.95653 19.3837 3.85588 19.1409C3.75523 18.8981 3.70343 18.6378 3.70343 18.375C3.70343 18.1122 3.75523 17.8519 3.85588 17.6091C3.95653 17.3663 4.10405 17.1457 4.29 16.96L4.35 16.9C4.58054 16.6643 4.73519 16.365 4.794 16.0406C4.85282 15.7162 4.81312 15.3816 4.68 15.08C4.55324 14.7842 4.34276 14.532 4.07447 14.3543C3.80618 14.1766 3.49179 14.0813 3.17 14.08H3C2.46957 14.08 1.96086 13.8693 1.58579 13.4942C1.21071 13.1191 1 12.6104 1 12.08C1 11.5496 1.21071 11.0409 1.58579 10.6658C1.96086 10.2907 2.46957 10.08 3 10.08H3.09C3.42099 10.0723 3.742 9.96512 4.0113 9.77251C4.28059 9.5799 4.48572 9.31074 4.6 9C4.73312 8.69838 4.77282 8.36381 4.714 8.03941C4.65519 7.71502 4.50054 7.41568 4.27 7.18L4.21 7.12C4.02405 6.93425 3.87653 6.71368 3.77588 6.47088C3.67523 6.22808 3.62343 5.96783 3.62343 5.705C3.62343 5.44217 3.67523 5.18192 3.77588 4.93912C3.87653 4.69632 4.02405 4.47575 4.21 4.29C4.39575 4.10405 4.61632 3.95653 4.85912 3.85588C5.10192 3.75523 5.36217 3.70343 5.625 3.70343C5.88783 3.70343 6.14808 3.75523 6.39088 3.85588C6.63368 3.95653 6.85425 4.10405 7.04 4.29L7.1 4.35C7.33568 4.58054 7.63502 4.73519 7.95941 4.794C8.28381 4.85282 8.61838 4.81312 8.92 4.68H9C9.29577 4.55324 9.54802 4.34276 9.72569 4.07447C9.90337 3.80618 9.99872 3.49179 10 3.17V3C10 2.46957 10.2107 1.96086 10.5858 1.58579C10.9609 1.21071 11.4696 1 12 1C12.5304 1 13.0391 1.21071 13.4142 1.58579C13.7893 1.96086 14 2.46957 14 3V3.09C14.0013 3.41179 14.0966 3.72618 14.2743 3.99447C14.452 4.26276 14.7042 4.47324 15 4.6C15.3016 4.73312 15.6362 4.77282 15.9606 4.714C16.285 4.65519 16.5843 4.50054 16.82 4.27L16.88 4.21C17.0657 4.02405 17.2863 3.87653 17.5291 3.77588C17.7719 3.67523 18.0322 3.62343 18.295 3.62343C18.5578 3.62343 18.8181 3.67523 19.0609 3.77588C19.3037 3.87653 19.5243 4.02405 19.71 4.21C19.896 4.39575 20.0435 4.61632 20.1441 4.85912C20.2448 5.10192 20.2966 5.36217 20.2966 5.625C20.2966 5.88783 20.2448 6.14808 20.1441 6.39088C20.0435 6.63368 19.896 6.85425 19.71 7.04L19.65 7.1C19.4195 7.33568 19.2648 7.63502 19.206 7.95941C19.1472 8.28381 19.1869 8.61838 19.32 8.92V9C19.4468 9.29577 19.6572 9.54802 19.9255 9.72569C20.1938 9.90337 20.5082 9.99872 20.83 10H21C21.5304 10 22.0391 10.2107 22.4142 10.5858C22.7893 10.9609 23 11.4696 23 12C23 12.5304 22.7893 13.0391 22.4142 13.4142C22.0391 13.7893 21.5304 14 21 14H20.91C20.5882 14.0013 20.2738 14.0966 20.0055 14.2743C19.7372 14.452 19.5268 14.7042 19.4 15Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span v-if="!isCollapsed" class="nav-label">Settings</span>
        </div>

        <button class="nav-item logout-item" @click="handleLogout">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
            <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M16 17L21 12L16 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M21 12H9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span v-if="!isCollapsed" class="nav-label">Log out</span>
        </button>
      </div>
    </nav>

    <!-- Resize handle -->
    <div v-if="!isCollapsed" class="resize-handle" @mousedown="startResize"></div>
  </aside>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authApi } from '@/api/auth'
import type { EnrolledClass } from '@/api/student'

const props = defineProps<{
  enrolledClasses?: EnrolledClass[]
  selectedClassId?: string | null  // ✅ FIXED: Allow null
  upcomingClasses?: EnrolledClass[]
  unreadCount?: number
  isMobileOpen?: boolean
}>()

const emit = defineEmits<{
  'select-class': [cls: EnrolledClass]
  'navigate-to-page': [path: string]
  'update:collapsed': [value: boolean]
  'close-mobile': []
}>()

const route = useRoute()
const router = useRouter()

const isCollapsed = ref(false)
const sidebarWidth = ref(240)
const isResizing = ref(false)

const todayFormatted = computed(() => {
  return new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
})

function isActive(path: string): boolean {
  return route.path === path || route.path.startsWith(path + '/')
}

// ✅ FIXED: Better null handling and type coercion
const isClassActive = (classId: string): boolean => {
  if (!props.selectedClassId || !classId) {
    return false
  }
  // Ensure both are strings for comparison
  return String(props.selectedClassId) === String(classId)
}

function selectClass(cls: EnrolledClass) {
  emit('select-class', cls)
}

function navigateToPage(path: string) {
  emit('navigate-to-page', path)

}

function handleLogout() {
  authApi.logout()
  router.push('/login')
}

function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value
  emit('update:collapsed', isCollapsed.value)
}

function getSubjectColorClass(subjectName: string): string {
  const s = subjectName.toLowerCase()
  if (s.includes('physics')) return 'color-purple'
  if (s.includes('math')) return 'color-blue'
  if (s.includes('chemistry')) return 'color-orange'
  if (s.includes('biology')) return 'color-green'
  if (s.includes('english')) return 'color-yellow'
  return 'color-default'
}

function formatUpcomingTime(startTime: string): string {
  const [h, m] = startTime.split(':').map(Number)
  const hour = h % 12 || 12
  const ampm = h >= 12 ? 'PM' : 'AM'
  return `${hour}:${m.toString().padStart(2, '0')} ${ampm}`
}

function startResize() {
  isResizing.value = true
  document.addEventListener('mousemove', resize)
  document.addEventListener('mouseup', stopResize)
  document.body.style.cursor = 'ew-resize'
  document.body.style.userSelect = 'none'
}

function resize(e: MouseEvent) {
  if (!isResizing.value) return
  const newWidth = Math.min(Math.max(e.clientX, 200), 400)
  sidebarWidth.value = newWidth
}

function stopResize() {
  isResizing.value = false
  document.removeEventListener('mousemove', resize)
  document.removeEventListener('mouseup', stopResize)
  document.body.style.cursor = ''
  document.body.style.userSelect = ''
}

onMounted(() => {
  const saved = localStorage.getItem('student-sidebar-collapsed')
  if (saved === 'true') {
    isCollapsed.value = true
    emit('update:collapsed', true)
  }
})

onUnmounted(() => {
  document.removeEventListener('mousemove', resize)
  document.removeEventListener('mouseup', stopResize)
})

watch(isCollapsed, (val) => {
  localStorage.setItem('student-sidebar-collapsed', String(val))
})
</script>

<style scoped>
.sidebar {
  width: 280px;
  min-width: 280px;
  background: #f7f6f3;
  display: flex;
  flex-direction: column;
  height: 100vh;
  position: sticky;
  top: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  transition: width 0.2s ease, min-width 0.2s ease;
  flex-shrink: 0;
  border-right: 1px solid rgba(0, 0, 0, 0.06);
}

.sidebar.collapsed {
  width: 48px;
  min-width: 48px;
}

/* Header */
.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 8px 8px;
  flex-shrink: 0;
}

.workspace-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 6px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.1s;
  flex: 1;
  min-width: 0;
}

.workspace-selector:hover {
  background: rgba(0, 0, 0, 0.04);
}

.workspace-icon {
  width: 22px;
  height: 22px;
  border-radius: 4px;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.workspace-img {
  width: 16px;
  height: 16px;
  object-fit: contain;
}

.workspace-name {
  font-size: 15px;
  font-weight: 500;
  color: #37352f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chevron {
  width: 12px;
  height: 12px;
  color: rgba(0, 0, 0, 0.4);
  flex-shrink: 0;
}

.collapse-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(0, 0, 0, 0.4);
  transition: all 0.1s;
  opacity: 0;
}

.sidebar:hover .collapse-btn {
  opacity: 1;
}

.collapse-btn:hover {
  background: rgba(0, 0, 0, 0.06);
  color: rgba(0, 0, 0, 0.7);
}

.collapse-btn svg {
  width: 14px;
  height: 14px;
}

.expand-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(0, 0, 0, 0.4);
  transition: all 0.1s;
}

.expand-btn:hover {
  background: rgba(0, 0, 0, 0.08);
  color: rgba(0, 0, 0, 0.65);
}

.expand-btn svg {
  width: 14px;
  height: 14px;
}

/* Navigation */
.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 0 12px;
}

.nav-main {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.nav-bottom {
  margin-top: auto;
  padding-bottom: 12px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.nav-divider {
  height: 1px;
  background: rgba(0, 0, 0, 0.06);
  margin: 8px 0;
}

.nav-section-label {
  font-size: 11px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.4);
  padding: 12px 8px 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-date {
  font-size: 10px;
  font-weight: 400;
  text-transform: none;
  letter-spacing: 0;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  color: #37352f;
  text-decoration: none;
  font-size: 15px;
  font-weight: 400;
  cursor: pointer;
  transition: all 0.1s;
  border: none;
  background: transparent;
  border-radius: 3px;
  width: 100%;
  text-align: left;
}

.sidebar.collapsed .nav-item {
  justify-content: center;
  padding: 8px;
}

.nav-item:hover {
  background: rgba(0, 0, 0, 0.04);
  color: #37352f;
}

.nav-item.active {
  background: rgba(0, 0, 0, 0.08);
  color: #37352f;
  font-weight: 500;
}

.nav-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  opacity: 0.7;
  color: #37352f;
}

.nav-label {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.badge {
  background: #eb5757;
  color: white;
  font-size: 11px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}

.badge.pending {
  background: #fef3c7;
  color: #b45309;
  font-size: 10px;
}

.logout-item {
  color: rgba(0, 0, 0, 0.5);
}

/* Class Item Specific Styles */
.class-item {
  padding: 5px 8px;
}

.class-icon {
  width: 20px;
  height: 20px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.class-icon svg {
  width: 14px;
  height: 14px;
}

.class-icon.color-purple {
  background: #e8deee;
  color: #9065b0;
}

.class-icon.color-blue {
  background: #d3e5ef;
  color: #2383e2;
}

.class-icon.color-orange {
  background: #feebc8;
  color: #c05621;
}

.class-icon.color-green {
  background: #c6f6d5;
  color: #276749;
}

.class-icon.color-yellow {
  background: #fefcbf;
  color: #975a16;
}

.class-icon.color-default {
  background: rgba(0, 0, 0, 0.04);
  color: rgba(0, 0, 0, 0.6);
}

/* Upcoming Items */
.upcoming-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.1s;
  background: rgba(0, 0, 0, 0.02);
  margin-bottom: 4px;
}

.upcoming-item:hover {
  background: rgba(0, 0, 0, 0.04);
}

.upcoming-time {
  font-size: 12px;
  font-weight: 400;
  color: rgba(0, 0, 0, 0.5);
  min-width: 65px;
}

.upcoming-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.upcoming-subject {
  font-size: 13px;
  font-weight: 500;
  color: #37352f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.upcoming-tutor {
  font-size: 11px;
  color: rgba(0, 0, 0, 0.5);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty-upcoming {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
  padding: 8px;
  text-align: center;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 16px 8px;
}

.empty-state p {
  font-size: 13px;
  color: rgba(0, 0, 0, 0.5);
  margin: 0 0 12px 0;
}

.add-class-btn {
  padding: 6px 12px;
  background: rgba(168, 87, 81, 0.1);
  color: #a85751;
  border: none;
  border-radius: 3px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.1s;
}

.add-class-btn:hover {
  background: rgba(168, 87, 81, 0.15);
}

/* Resize handle */
.resize-handle {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  cursor: ew-resize;
  background: transparent;
  transition: background 0.15s;
}

.resize-handle:hover {
  background: rgba(0, 0, 0, 0.06);
}

/* Scrollbar */
.sidebar-nav::-webkit-scrollbar {
  width: 6px;
}

.sidebar-nav::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar-nav::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}

.sidebar-nav::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.2);
}

/* Tablet adjustments */
@media (max-width: 1024px) {
  .sidebar {
    width: 240px;
    min-width: 240px;
  }

  .sidebar.collapsed {
    width: 48px;
    min-width: 48px;
  }
}

/* Mobile styles */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 100;
    width: 280px;
    min-width: 280px;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
    box-shadow: none;
  }

  .sidebar.mobile-open {
    transform: translateX(0);
    box-shadow: 4px 0 24px rgba(0, 0, 0, 0.15);
  }

  .sidebar.collapsed {
    width: 280px;
    min-width: 280px;
    transform: translateX(-100%);
  }

  .sidebar.collapsed.mobile-open {
    transform: translateX(0);
  }

  .resize-handle {
    display: none;
  }

  .collapse-btn {
    display: none;
  }

  .expand-btn {
    display: none;
  }

  /* Show all content on mobile, no collapse */
  .nav-label,
  .nav-section-label,
  .upcoming-item,
  .empty-upcoming,
  .empty-state,
  .badge {
    display: flex !important;
  }
}

/* Phone adjustments */
@media (max-width: 480px) {
  .sidebar {
    width: 85vw;
    min-width: 85vw;
    max-width: 320px;
  }

  .sidebar-header {
    padding: 16px 12px 12px;
  }

  .sidebar-nav {
    padding: 0 8px;
  }

  .nav-item {
    padding: 10px 12px;
    font-size: 15px;
  }

  .upcoming-item {
    padding: 10px 12px;
  }
}

/* Small phone */
@media (max-width: 360px) {
  .sidebar {
    width: 90vw;
  }

  .workspace-name {
    font-size: 14px;
  }

  .nav-item {
    font-size: 14px;
  }
}
</style>
