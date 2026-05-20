<template>
  <aside class="sidebar" :class="{ collapsed: isCollapsed, 'mobile-open': isMobileOpen }">
    <!-- Workspace Header -->
    <div class="workspace-header">
      <div class="workspace-selector" @click="isCollapsed && toggleCollapse()">
        <div class="workspace-icon">
          <img src="/logo.png" alt="Ryse Academy" />
        </div>
        <span v-if="!isCollapsed" class="workspace-name">Ryse Academy</span>
        <button v-if="!isCollapsed" class="collapse-btn" @click.stop="toggleCollapse">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button v-if="isCollapsed" class="expand-btn" @click.stop="toggleCollapse">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Navigation Items -->
    <nav class="nav-section">
      <div
        class="nav-item"
        :class="{ active: isActive('/tutor/dashboard') }"
        @click="navigateToPage('/tutor/dashboard')"
      >
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <polyline points="9,22 9,12 15,12 15,22" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span v-if="!isCollapsed" class="nav-label">Home</span>
      </div>

      <div
        class="nav-item"
        :class="{ active: isActive('/tutor/notifications') }"
        @click="navigateToPage('/tutor/notifications')"
      >
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
          <path d="M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span v-if="!isCollapsed" class="nav-label">Notifications</span>
        <span v-if="!isCollapsed && unreadCount && unreadCount > 0" class="nav-badge">{{ unreadCount }}</span>
      </div>
    </nav>

    <!-- Divider -->
    <div v-if="!isCollapsed" class="section-divider"></div>

    <!-- My Classes Section -->
    <div v-if="!isCollapsed" class="section-label">My Classes</div>
    <div class="classes-list">
      <div
        v-for="cls in myClasses"
        :key="cls.class.id"
        class="class-item"
        :class="{ active: isClassActive(cls.class.id) }"
        @click="selectClass(cls)"
      >
        <div class="class-icon" :class="getSubjectColor(cls.subject.name)">
          <!-- Physics Icon -->
          <svg v-if="isSubject(cls.subject.name, 'physics')" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="2" fill="currentColor"/>
            <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5"/>
            <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" transform="rotate(60 12 12)"/>
            <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" transform="rotate(120 12 12)"/>
          </svg>
          <!-- Chemistry Icon -->
          <svg v-else-if="isSubject(cls.subject.name, 'chemistry')" viewBox="0 0 24 24" fill="none">
            <path d="M9 3h6v6l4 10a2 2 0 01-2 2H7a2 2 0 01-2-2l4-10V3z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M9 3h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <!-- Math Icon -->
          <svg v-else-if="isSubject(cls.subject.name, 'math')" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M7 17h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <!-- Biology Icon -->
          <svg v-else-if="isSubject(cls.subject.name, 'biology')" viewBox="0 0 24 24" fill="none">
            <path d="M7 21c0-8 6-14 14-14-2 8-6 14-14 14z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M7 21c4-4 6-8 8-14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <!-- English Icon -->
          <svg v-else-if="isSubject(cls.subject.name, 'english')" viewBox="0 0 24 24" fill="none">
            <path d="M4 5h5a3 3 0 013 3v11a2 2 0 00-2-2H4V5z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M20 5h-5a3 3 0 00-3 3v11a2 2 0 012-2h6V5z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <!-- Default Icon -->
          <svg v-else viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/>
            <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.5"/>
          </svg>
        </div>
        <div v-if="!isCollapsed" class="class-info">
          <span class="class-name">{{ cls.class.yearLevel }} {{ cls.subject.name }}</span>
          <span class="class-schedule">{{ formatSchedule(cls.class.dayOfWeek, cls.class.startTime) }}</span>
        </div>
        <span v-if="!isCollapsed" class="class-badge">{{ cls.enrollmentCount }}</span>
      </div>
      <div v-if="!myClasses || myClasses.length === 0" class="no-classes">
        <p v-if="!isCollapsed">No classes assigned</p>
      </div>
    </div>

    <!-- Divider -->
    <div v-if="!isCollapsed" class="section-divider"></div>

    <!-- Upcoming Section -->
    <div v-if="!isCollapsed && upcomingSessions && upcomingSessions.length > 0" class="section-label">Upcoming</div>
    <div v-if="!isCollapsed" class="upcoming-list">
    <div
      v-for="session in upcomingSessions?.slice(0, 3)"
      :key="session.id"
      class="upcoming-item"
      @click="handleUpcomingClick(session)"
    >
      <div class="upcoming-icon">
        <svg viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/>
          <path d="M12 7v5l3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </div>
      <div class="upcoming-info">
        <span class="upcoming-title">{{ getSessionDisplayName(session) }}</span>
        <span class="upcoming-time">{{ formatSessionTime(session.scheduledAt) }}</span>
      </div>
    </div>
  </div>

    <!-- Bottom Section -->
    <div class="sidebar-bottom">
      <div class="nav-item" @click="navigateToPage('/tutor/settings')">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span v-if="!isCollapsed" class="nav-label">Settings</span>
      </div>
      <div class="nav-item logout-item" @click="handleLogout">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <polyline points="16,17 21,12 16,7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span v-if="!isCollapsed" class="nav-label">Logout</span>
      </div>
    </div>

    <!-- Resize Handle -->
    <div
      v-if="!isCollapsed"
      class="resize-handle"
      @mousedown="startResize"
    ></div>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authApi } from '@/api/auth'
import type { TutorClass } from '@/api/tutor'

interface Session {
  id: string
  classGroupId: string
  subject: string
  scheduledAt: string
  durationMinutes: number
  status: string
  studentCount: number
}

const props = defineProps<{
  myClasses?: TutorClass[] 
  selectedClassId?: string | null 
  upcomingSessions?: Session[]
  unreadCount?: number
  isMobileOpen?: boolean
}>()

const emit = defineEmits<{
  'select-class': [cls: TutorClass]
  'navigate-to-page': [path: string]
  'update:collapsed': [collapsed: boolean]
  'close-mobile': []
}>()

const route = useRoute()
const router = useRouter()
const isCollapsed = ref(false)
const sidebarWidth = ref(280)
const isResizing = ref(false)

function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value
  emit('update:collapsed', isCollapsed.value)
}

function isActive(path: string): boolean {
  return route.path === path || route.path.startsWith(path + '/')
}

function isClassActive(classId: string): boolean {
  if (!props.selectedClassId || !classId) return false
  return String(props.selectedClassId) === String(classId)
}

function selectClass(cls: TutorClass) {
  emit('select-class', cls)
  emit('close-mobile')
}

function navigateToPage(path: string) {
  emit('navigate-to-page', path)
  router.push(path)
  emit('close-mobile')
}

function handleUpcomingClick(session: Session) {
  const cls = props.myClasses?.find(c => c.class.id === session.classGroupId)
  if (cls) {
    emit('select-class', cls)
  }
}

function handleLogout() {
  authApi.logout()
  router.push('/login')
}

function getSessionDisplayName(session: Session): string {
  // Try to find the matching class to get proper display name
  const matchingClass = props.myClasses?.find(c => c.class.id === session.classGroupId)
  
  if (matchingClass) {
    // Use year level + subject name (e.g., "Year 10 Physics")
    return `${matchingClass.class.yearLevel} ${matchingClass.subject.name}`
  }
  
  // Fallback to just the subject if class not found
  return session.subject || 'Upcoming Session'
}

function formatSchedule(day: string, time: string): string {
  const days: Record<string, string> = {
    monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed',
    thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun'
  }
  return `${days[day?.toLowerCase()] || day} • ${time}`
}

function formatSessionTime(dateString: string): string {
  const date = new Date(dateString)
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  let dayLabel = ''
  if (date.toDateString() === today.toDateString()) {
    dayLabel = 'Today'
  } else if (date.toDateString() === tomorrow.toDateString()) {
    dayLabel = 'Tomorrow'
  } else {
    dayLabel = date.toLocaleDateString('en-US', { weekday: 'short' })
  }

  const hour = date.getHours()
  const minutes = date.getMinutes()
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const h12 = hour % 12 || 12
  return `${dayLabel}, ${h12}:${minutes.toString().padStart(2, '0')} ${ampm}`
}

function getSubjectColor(subject: string): string {
  const lowered = subject?.toLowerCase() || ''
  if (lowered.includes('physics')) return 'purple'
  if (lowered.includes('chemistry')) return 'orange'
  if (lowered.includes('math')) return 'blue'
  if (lowered.includes('biology')) return 'green'
  if (lowered.includes('english')) return 'yellow'
  return 'gray'
}

function isSubject(subject: string, target: string): boolean {
  return subject?.toLowerCase().includes(target.toLowerCase()) || false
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
</script>

<style scoped>
.sidebar {
  width: 280px;
  min-width: 280px;
  height: 100vh;
  background: #f7f6f3;
  display: flex;
  flex-direction: column;
  position: relative;
  transition: width 0.2s ease, min-width 0.2s ease;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.sidebar.collapsed {
  width: 48px;
  min-width: 48px;
}

/* Workspace Header */
.workspace-header {
  padding: 12px 8px 8px;
  flex-shrink: 0;
}

.workspace-selector {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.1s;
}

.workspace-selector:hover {
  background: rgba(0, 0, 0, 0.04);
}

.workspace-icon {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}

.workspace-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.workspace-name {
  flex: 1;
  font-size: 14px;
  font-weight: 600;
  color: #37352f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.collapse-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  border-radius: 4px;
  cursor: pointer;
  color: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.1s, background 0.1s;
}

.workspace-selector:hover .collapse-btn {
  opacity: 1;
}

.collapse-btn:hover {
  background: rgba(0, 0, 0, 0.08);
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
  color: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: opacity 0.1s, background 0.1s;
}

.expand-btn:hover {
  background: rgba(0, 0, 0, 0.08);
}

.expand-btn svg {
  width: 14px;
  height: 14px;
}

/* Navigation */
.nav-section {
  padding: 4px 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 4px;
  cursor: pointer;
  color: rgba(0, 0, 0, 0.65);
  transition: background 0.1s;
  position: relative;
}

.nav-item:hover {
  background: rgba(0, 0, 0, 0.04);
}

.nav-item.active {
  background: rgba(0, 0, 0, 0.06);
  color: #37352f;
}

.nav-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.nav-label {
  font-size: 14px;
  font-weight: 400;
}

.nav-badge {
  margin-left: auto;
  background: #eb5757;
  color: white;
  font-size: 11px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 10px;
  min-width: 18px;
  text-align: center;
}

/* Section Divider */
.section-divider {
  height: 1px;
  background: rgba(0, 0, 0, 0.06);
  margin: 8px 16px;
}

/* Section Label */
.section-label {
  padding: 8px 16px 4px;
  font-size: 11px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.4);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Classes List */
.classes-list {
  padding: 0 8px;
  flex: 1;
  overflow-y: auto;
}

.class-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.1s;
  margin-bottom: 2px;
}

.class-item:hover {
  background: rgba(0, 0, 0, 0.04);
}

.class-item.active {
  background: rgba(0, 0, 0, 0.06);
}

.class-icon {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: white;
}

.class-icon svg {
  width: 16px;
  height: 16px;
}

.class-icon.purple {
  background: linear-gradient(135deg, #9b7ab0 0%, #b794c9 100%);
}

.class-icon.blue {
  background: linear-gradient(135deg, #5a94c4 0%, #7ab3e0 100%);
}

.class-icon.orange {
  background: linear-gradient(135deg, #e6a54d 0%, #f5c078 100%);
}

.class-icon.green {
  background: linear-gradient(135deg, #6db387 0%, #8bc99e 100%);
}

.class-icon.yellow {
  background: linear-gradient(135deg, #d4a941 0%, #f0c75e 100%);
}

.class-icon.gray {
  background: linear-gradient(135deg, #8b8b8b 0%, #a8a8a8 100%);
}

.class-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.class-name {
  font-size: 14px;
  font-weight: 500;
  color: #37352f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.class-schedule {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
}

.class-badge {
  font-size: 11px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.4);
  background: rgba(0, 0, 0, 0.04);
  padding: 2px 6px;
  border-radius: 4px;
}

.no-classes {
  text-align: center;
  padding: 16px;
  color: rgba(0, 0, 0, 0.4);
  font-size: 13px;
}

/* Upcoming List */
.upcoming-list {
  padding: 0 8px;
}

.upcoming-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.1s;
}

.upcoming-item:hover {
  background: rgba(0, 0, 0, 0.04);
}

.upcoming-icon {
  width: 24px;
  height: 24px;
  color: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
}

.upcoming-icon svg {
  width: 18px;
  height: 18px;
}

.upcoming-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.upcoming-title {
  font-size: 13px;
  font-weight: 500;
  color: #37352f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.upcoming-time {
  font-size: 11px;
  color: rgba(0, 0, 0, 0.4);
}

/* Bottom Section */
.sidebar-bottom {
  margin-top: auto;
  padding: 8px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.logout-item:hover {
  color: #eb5757;
}

/* Resize Handle */
.resize-handle {
  position: absolute;
  top: 0;
  right: 0;
  width: 4px;
  height: 100%;
  cursor: ew-resize;
  background: transparent;
  transition: background 0.2s;
}

.resize-handle:hover {
  background: rgba(0, 0, 0, 0.08);
}

/* Scrollbar */
.classes-list::-webkit-scrollbar {
  width: 6px;
}

.classes-list::-webkit-scrollbar-track {
  background: transparent;
}

.classes-list::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}

.classes-list::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.15);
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
  .section-label,
  .section-divider,
  .class-info,
  .class-badge,
  .upcoming-list,
  .nav-badge {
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

  .workspace-header {
    padding: 16px 12px 12px;
  }

  .nav-section {
    padding: 4px 12px;
  }

  .classes-list {
    padding: 0 12px;
  }

  .nav-item {
    padding: 10px 12px;
  }

  .class-item {
    padding: 10px 12px;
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
    font-size: 13px;
  }

  .nav-label {
    font-size: 13px;
  }

  .class-name {
    font-size: 13px;
  }
}
</style>
