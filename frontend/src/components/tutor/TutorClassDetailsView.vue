<template>
  <div class="class-details-view">
    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading class details...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-container">
      <p>{{ error }}</p>
      <button @click="loadClassDetails" class="btn-retry">Retry</button>
    </div>

    <template v-else-if="classDetails">
      <!-- Page Header -->
      <div class="page-header">
        <div class="page-icon" :class="getSubjectColor(classDetails.subject.name)">
          <!-- Physics Icon -->
          <svg v-if="isSubject(classDetails.subject.name, 'physics')" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="2" fill="currentColor"/>
            <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5"/>
            <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" transform="rotate(60 12 12)"/>
            <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" transform="rotate(120 12 12)"/>
          </svg>
          <!-- Chemistry Icon -->
          <svg v-else-if="isSubject(classDetails.subject.name, 'chemistry')" viewBox="0 0 24 24" fill="none">
            <path d="M9 3h6v6l4 10a2 2 0 01-2 2H7a2 2 0 01-2-2l4-10V3z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M9 3h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <!-- Math Icon -->
          <svg v-else-if="isSubject(classDetails.subject.name, 'math')" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M7 17h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <!-- Biology Icon -->
          <svg v-else-if="isSubject(classDetails.subject.name, 'biology')" viewBox="0 0 24 24" fill="none">
            <path d="M7 21c0-8 6-14 14-14-2 8-6 14-14 14z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M7 21c4-4 6-8 8-14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <!-- Default Icon -->
          <svg v-else viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/>
            <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.5"/>
          </svg>
        </div>
        <div class="page-title-section">
          <h1 class="page-title">{{ getClassTitle() }}</h1>
          <p class="page-subtitle">{{ formatScheduleBadge() }} · {{ classDetails.meetingLink ? 'Online' : 'Location TBD' }}</p>
        </div>
      </div>

      <!-- Stats Row -->
      <div class="stats-row">
        <div class="stat-card">
          <span class="stat-value">{{ enrolledStudents.length }}</span>
          <span class="stat-label">Students</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ upcomingSessions.length }}</span>
          <span class="stat-label">Upcoming</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ classDetails.durationMinutes }}</span>
          <span class="stat-label">Minutes</span>
        </div>
      </div>

      <!-- Two Column Layout -->
      <div class="content-grid">
        <!-- Left Column: Students -->
        <div class="content-card">
          <div class="card-header">
            <h3 class="card-title">Students</h3>
            <span class="card-badge">{{ enrolledStudents.length }}/{{ classDetails.maxCapacity }}</span>
          </div>

          <div class="students-list">
            <div
              v-for="student in enrolledStudents.slice(0, 6)"
              :key="student.id"
              class="student-item"
            >
              <div class="student-avatar">{{ student.name.charAt(0) }}</div>
              <div class="student-info">
                <span class="student-name">{{ student.name }}</span>
                <span class="student-email">{{ student.email }}</span>
              </div>
            </div>
            <div v-if="enrolledStudents.length === 0" class="empty-state">
              <p>No students enrolled yet</p>
            </div>
          </div>

          <!-- Pending Students -->
          <div v-if="pendingStudents.length > 0" class="pending-section">
            <div class="pending-header">
              <span class="pending-label">Pending Approval</span>
              <span class="pending-count">{{ pendingStudents.length }}</span>
            </div>
            <div
              v-for="student in pendingStudents.slice(0, 3)"
              :key="student.id"
              class="student-item pending"
            >
              <div class="student-avatar pending">{{ student.name.charAt(0) }}</div>
              <div class="student-info">
                <span class="student-name">{{ student.name }}</span>
                <span class="student-email">{{ student.email }}</span>
              </div>
              <div class="pending-actions">
                <button class="btn-icon approve" @click="approveEnrollment(student.enrollmentId)" :disabled="submitting">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
                <button class="btn-icon reject" @click="rejectEnrollment(student.enrollmentId)" :disabled="submitting">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Sessions -->
        <div class="content-card">
          <div class="card-header">
            <h3 class="card-title">Upcoming Sessions</h3>
          </div>

          <div class="sessions-list" v-if="upcomingSessions.length > 0">
            <div
              v-for="session in upcomingSessions.slice(0, 5)"
              :key="session.id"
              class="session-item"
              @click="viewSession(session)"
            >
              <div class="session-date">
                <span class="session-day">{{ formatSessionDay(session.scheduledAt) }}</span>
                <span class="session-month">{{ formatSessionMonth(session.scheduledAt) }}</span>
              </div>
              <div class="session-info">
                <span class="session-time">{{ formatSessionTime(session.scheduledAt) }}</span>
                <span class="session-duration">{{ session.durationMinutes }} min</span>
              </div>
              <span :class="['session-status', session.status]">{{ session.status }}</span>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>No upcoming sessions</p>
          </div>
        </div>
      </div>

      <!-- Attendance Section -->
      <div class="content-card attendance-card">
        <div class="card-header">
          <h3 class="card-title">Attendance</h3>
          <p class="card-description">Mark attendance for past and current sessions</p>
        </div>

        <div class="attendance-list" v-if="attendanceSessions.length > 0">
          <!-- This Week -->
          <div v-if="thisWeekSessions.length > 0" class="attendance-group">
            <div class="group-header">
              <span class="group-title">This Week</span>
              <span class="group-count">{{ thisWeekSessions.length }} sessions</span>
            </div>
            <div
              v-for="session in thisWeekSessions"
              :key="session.id"
              class="attendance-item"
            >
              <div class="attendance-date">
                <span class="att-day">{{ formatSessionDay(session.scheduledAt) }}</span>
                <span class="att-month">{{ formatSessionMonth(session.scheduledAt) }}</span>
              </div>
              <div class="attendance-info">
                <span class="att-time">{{ formatSessionTime(session.scheduledAt) }}</span>
                <span class="att-date-full">{{ formatSessionDate(session.scheduledAt) }}</span>
              </div>
              <button
                class="btn-attendance"
                @click="openAttendanceModal(session)"
                :disabled="enrolledStudents.length === 0"
              >
                <svg viewBox="0 0 20 20" fill="none">
                  <path d="M16 6L8 14L4 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Mark Attendance
              </button>
            </div>
          </div>

          <!-- Archive -->
          <div v-if="archiveSessions.length > 0" class="attendance-group">
            <div class="group-header clickable" @click="showArchive = !showArchive">
              <span class="group-title">Archive</span>
              <div class="group-right">
                <span class="group-count">{{ archiveSessions.length }} sessions</span>
                <svg class="expand-icon" :class="{ expanded: showArchive }" viewBox="0 0 20 20" fill="none">
                  <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
            </div>
            <template v-if="showArchive">
              <div
                v-for="session in archiveSessions"
                :key="session.id"
                class="attendance-item"
              >
                <div class="attendance-date">
                  <span class="att-day">{{ formatSessionDay(session.scheduledAt) }}</span>
                  <span class="att-month">{{ formatSessionMonth(session.scheduledAt) }}</span>
                </div>
                <div class="attendance-info">
                  <span class="att-time">{{ formatSessionTime(session.scheduledAt) }}</span>
                  <span class="att-date-full">{{ formatSessionDate(session.scheduledAt) }}</span>
                </div>
                <button
                  class="btn-attendance"
                  @click="openAttendanceModal(session)"
                  :disabled="enrolledStudents.length === 0"
                >
                  <svg viewBox="0 0 20 20" fill="none">
                    <path d="M16 6L8 14L4 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  Mark Attendance
                </button>
              </div>
            </template>
          </div>
        </div>
        <div v-else class="empty-state centered">
          <svg viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="20" stroke="currentColor" stroke-width="2"/>
            <path d="M16 24L22 30L32 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <p>No sessions available for attendance</p>
          <span>Sessions will appear here once they are scheduled</span>
        </div>
      </div>
    </template>

    <!-- Attendance Modal -->
    <AttendanceModal
      v-if="showAttendanceModal && currentSession && classDetails"
      :session="currentSession"
      :class-group="classDetails"
      :students="enrolledStudents"
      :api-method="tutorApi.markAttendance"
      :get-attendance-method="tutorApi.getSessionAttendance"
      @close="closeAttendanceModal"
      @saved="handleAttendanceSaved"
    />

    <!-- Session Detail Modal -->
    <div v-if="viewingSession" class="modal-overlay" @click="closeSessionModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Session Details</h3>
          <button class="btn-close" @click="closeSessionModal">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <div class="modal-body">
          <div class="detail-row">
            <label>Date & Time</label>
            <span>{{ formatSessionDate(viewingSession.scheduledAt) }} at {{ formatSessionTime(viewingSession.scheduledAt) }}</span>
          </div>
          <div class="detail-row">
            <label>Duration</label>
            <span>{{ viewingSession.durationMinutes }} minutes</span>
          </div>
          <div class="detail-row">
            <label>Status</label>
            <span :class="['session-status', viewingSession.status]">{{ viewingSession.status }}</span>
          </div>
          <div v-if="viewingSession.meetingLink" class="detail-row">
            <label>Meeting Link</label>
            <a :href="viewingSession.meetingLink" target="_blank">{{ viewingSession.meetingLink }}</a>
          </div>

          <div class="notes-section">
            <label>Session Notes</label>
            <textarea
              v-model="sessionNotes"
              placeholder="Add notes about this session..."
              rows="4"
            ></textarea>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary" @click="closeSessionModal">Close</button>
          <button class="btn-primary" @click="saveSessionNotes" :disabled="submitting">
            {{ submitting ? 'Saving...' : 'Save Notes' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { tutorApi } from '@/api/tutor'
import AttendanceModal from '@/components/modals/AttendanceModal.vue'

const route = useRoute()

const loading = ref(true)
const submitting = ref(false)
const classDetails = ref<any>(null)
const sessions = ref<any[]>([])
const enrolledStudents = ref<any[]>([])
const pendingStudents = ref<any[]>([])
const viewingSession = ref<any>(null)
const sessionNotes = ref('')
const showAttendanceModal = ref(false)
const currentSession = ref<any>(null)
const showArchive = ref(false)
const error = ref('')

// ✅ Get class ID from route
const classId = computed(() => route.params.id as string)

// ✅ Watch for route param changes
watch(
  () => route.params.id,
  async (newId) => {
    if (newId) {
      await loadClassDetails()
    }
  }
)

onMounted(async () => {
  await loadClassDetails()
})

async function loadClassDetails() {
  loading.value = true
  error.value = ''
  try {
    const data = await tutorApi.getClassDetails(classId.value)
    classDetails.value = data
    sessions.value = data.sessions || []
    enrolledStudents.value = data.enrolledStudents || []
    pendingStudents.value = data.pendingStudents || []
  } catch (err: any) {
    console.error('Failed to load class details:', err)
    error.value = err.response?.data?.error || 'Failed to load class details'
  } finally {
    loading.value = false
  }
}

const upcomingSessions = computed(() => {
  if (!sessions.value) return []
  const now = new Date()
  return sessions.value
    .filter(s => new Date(s.scheduledAt) > now && s.status === 'scheduled')
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
})

const attendanceSessions = computed(() => {
  if (!sessions.value) return []
  const now = new Date()
  return sessions.value
    .filter(s => {
      const sessionDate = new Date(s.scheduledAt)
      const sessionEnd = new Date(sessionDate.getTime() + (s.durationMinutes || 120) * 60000)
      return (sessionDate <= now || sessionEnd <= now) && (s.status === 'scheduled' || s.status === 'completed')
    })
    .sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime())
})

const thisWeekSessions = computed(() => {
  if (!attendanceSessions.value) return []
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const sevenDaysAgo = new Date(today)
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  return attendanceSessions.value.filter(session => {
    const sessionDate = new Date(session.scheduledAt)
    const sessionDateOnly = new Date(sessionDate.getFullYear(), sessionDate.getMonth(), sessionDate.getDate())
    return sessionDateOnly >= sevenDaysAgo
  })
})

const archiveSessions = computed(() => {
  if (!attendanceSessions.value) return []
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const sevenDaysAgo = new Date(today)
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  return attendanceSessions.value.filter(session => {
    const sessionDate = new Date(session.scheduledAt)
    const sessionDateOnly = new Date(sessionDate.getFullYear(), sessionDate.getMonth(), sessionDate.getDate())
    return sessionDateOnly < sevenDaysAgo
  })
})

function getClassTitle(): string {
  if (!classDetails.value) return ''
  const { subject, yearLevel, description } = classDetails.value
  return description || `${yearLevel} ${subject.name}`
}

function getSubjectColor(subjectName: string): string {
  const lowered = subjectName?.toLowerCase() || ''
  if (lowered.includes('physics')) return 'purple'
  if (lowered.includes('chemistry')) return 'orange'
  if (lowered.includes('math')) return 'blue'
  if (lowered.includes('biology')) return 'green'
  if (lowered.includes('english')) return 'yellow'
  return 'gray'
}

function isSubject(subjectName: string, target: string): boolean {
  return subjectName?.toLowerCase().includes(target.toLowerCase()) || false
}

function formatScheduleBadge(): string {
  if (!classDetails.value) return ''
  const { dayOfWeek, startTime, durationMinutes } = classDetails.value

  const dayMap: Record<string, string> = {
    monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday',
    thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday'
  }

  const [h, m] = startTime.split(':').map(Number)
  const startDate = new Date()
  startDate.setHours(h, m, 0)
  const endDate = new Date(startDate.getTime() + durationMinutes * 60000)

  const format = (date: Date) => {
    const hour = date.getHours()
    const ampm = hour >= 12 ? 'pm' : 'am'
    const h12 = hour % 12 || 12
    return `${h12}${ampm}`
  }

  return `${dayMap[dayOfWeek?.toLowerCase()] || dayOfWeek} ${format(startDate)}-${format(endDate)}`
}

function formatSessionDay(dateString: string): string {
  return new Date(dateString).getDate().toString()
}

function formatSessionMonth(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', { month: 'short' })
}

function formatSessionTime(dateString: string): string {
  return new Date(dateString).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function formatSessionDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function viewSession(session: any) {
  viewingSession.value = session
  sessionNotes.value = session.notes || ''
}

function closeSessionModal() {
  viewingSession.value = null
  sessionNotes.value = ''
}

async function saveSessionNotes() {
  if (!viewingSession.value) return
  submitting.value = true
  try {
    await tutorApi.updateSessionNotes(viewingSession.value.id, sessionNotes.value)
    const sessionIndex = sessions.value.findIndex(s => s.id === viewingSession.value.id)
    if (sessionIndex !== -1) {
      sessions.value[sessionIndex].notes = sessionNotes.value
    }
    closeSessionModal()
  } catch (error) {
    console.error('Failed to save notes:', error)
  } finally {
    submitting.value = false
  }
}

function openAttendanceModal(session: any) {
  currentSession.value = session
  showAttendanceModal.value = true
}

function closeAttendanceModal() {
  showAttendanceModal.value = false
  currentSession.value = null
}

function handleAttendanceSaved() {
  closeAttendanceModal()
  loadClassDetails()
}

async function approveEnrollment(enrollmentId: string) {
  submitting.value = true
  try {
    await tutorApi.approveEnrollment(enrollmentId)
    await loadClassDetails()
  } catch (error) {
    console.error('Failed to approve enrollment:', error)
  } finally {
    submitting.value = false
  }
}

async function rejectEnrollment(enrollmentId: string) {
  submitting.value = true
  try {
    await tutorApi.rejectEnrollment(enrollmentId)
    await loadClassDetails()
  } catch (error) {
    console.error('Failed to reject enrollment:', error)
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.class-details-view {
  padding: 32px 0;
  max-width: 900px;
  margin: 0 auto;
}

/* Loading */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  gap: 16px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(0, 0, 0, 0.1);
  border-top-color: #37352f;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-container p {
  color: rgba(0, 0, 0, 0.4);
  font-size: 14px;
}

/* Page Header */
.page-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 32px;
}

.page-icon {
  width: 44px;
  height: 44px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.page-icon svg {
  width: 24px;
  height: 24px;
}

.page-icon.purple { background: linear-gradient(135deg, #9b7ab0 0%, #b794c9 100%); }
.page-icon.blue { background: linear-gradient(135deg, #5a94c4 0%, #7ab3e0 100%); }
.page-icon.orange { background: linear-gradient(135deg, #e6a54d 0%, #f5c078 100%); }
.page-icon.green { background: linear-gradient(135deg, #6db387 0%, #8bc99e 100%); }
.page-icon.yellow { background: linear-gradient(135deg, #d4a941 0%, #f0c75e 100%); }
.page-icon.gray { background: linear-gradient(135deg, #8b8b8b 0%, #a8a8a8 100%); }

.page-title-section {
  flex: 1;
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

.page-subtitle {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.5);
  margin: 0;
}

/* Stats Row */
.stats-row {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.stat-card {
  flex: 1;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #37352f;
}

.stat-label {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Content Grid */
.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.content-card {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 8px;
  padding: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.card-title {
  font-size: 14px;
  font-weight: 600;
  color: #37352f;
  margin: 0;
}

.card-badge {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
  background: rgba(0, 0, 0, 0.04);
  padding: 2px 8px;
  border-radius: 4px;
}

.card-description {
  font-size: 13px;
  color: rgba(0, 0, 0, 0.4);
  margin: 4px 0 0 0;
}

/* Students List */
.students-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.student-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: 6px;
  transition: background 0.1s;
}

.student-item:hover {
  background: rgba(0, 0, 0, 0.02);
}

/* Add error container styles */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  gap: 16px;
}

.error-container p {
  color: #f44336;
  font-size: 16px;
}

.btn-retry {
  padding: 10px 24px;
  background: #37352f;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.btn-retry:hover {
  background: #1f1f1f;
}

/* Keep all your existing styles below */
.class-details-view {
  padding: 32px 0;
  max-width: 900px;
  margin: 0 auto;
}

.student-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #37352f 0%, #5a5a5a 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}

.student-avatar.pending {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.student-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.student-name {
  font-size: 14px;
  font-weight: 500;
  color: #37352f;
}

.student-email {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Pending Section */
.pending-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.pending-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.pending-label {
  font-size: 12px;
  font-weight: 600;
  color: #f59e0b;
}

.pending-count {
  font-size: 11px;
  background: #fef3c7;
  color: #92400e;
  padding: 1px 6px;
  border-radius: 10px;
}

.student-item.pending {
  background: #fffbeb;
}

.pending-actions {
  display: flex;
  gap: 4px;
}

.btn-icon {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.1s;
}

.btn-icon svg {
  width: 14px;
  height: 14px;
}

.btn-icon.approve {
  background: #dcfce7;
  color: #16a34a;
}

.btn-icon.approve:hover {
  background: #bbf7d0;
}

.btn-icon.reject {
  background: #fee2e2;
  color: #dc2626;
}

.btn-icon.reject:hover {
  background: #fecaca;
}

.btn-icon:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Sessions List */
.sessions-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.session-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.1s;
}

.session-item:hover {
  background: rgba(0, 0, 0, 0.02);
}

.session-date {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 36px;
  padding: 6px;
  background: rgba(0, 0, 0, 0.03);
  border-radius: 6px;
}

.session-day {
  font-size: 16px;
  font-weight: 700;
  color: #37352f;
  line-height: 1;
}

.session-month {
  font-size: 10px;
  color: rgba(0, 0, 0, 0.4);
  text-transform: uppercase;
}

.session-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.session-time {
  font-size: 13px;
  font-weight: 500;
  color: #37352f;
}

.session-duration {
  font-size: 11px;
  color: rgba(0, 0, 0, 0.4);
}

.session-status {
  font-size: 11px;
  font-weight: 500;
  padding: 3px 8px;
  border-radius: 4px;
  text-transform: capitalize;
}

.session-status.scheduled {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.session-status.completed {
  background: rgba(34, 197, 94, 0.1);
  color: #22c55e;
}

.session-status.cancelled {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

/* Attendance Card */
.attendance-card {
  margin-top: 0;
}

.attendance-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.attendance-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.group-header.clickable {
  cursor: pointer;
}

.group-header.clickable:hover {
  opacity: 0.8;
}

.group-title {
  font-size: 13px;
  font-weight: 600;
  color: #37352f;
}

.group-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.group-count {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
  background: rgba(0, 0, 0, 0.03);
  padding: 2px 8px;
  border-radius: 4px;
}

.expand-icon {
  width: 16px;
  height: 16px;
  color: rgba(0, 0, 0, 0.4);
  transition: transform 0.2s;
}

.expand-icon.expanded {
  transform: rotate(180deg);
}

.attendance-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  background: rgba(0, 0, 0, 0.02);
  border-radius: 8px;
}

.attendance-date {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 40px;
  padding: 6px 8px;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 6px;
}

.att-day {
  font-size: 16px;
  font-weight: 700;
  color: #37352f;
  line-height: 1;
}

.att-month {
  font-size: 10px;
  color: rgba(0, 0, 0, 0.4);
  text-transform: uppercase;
}

.attendance-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.att-time {
  font-size: 13px;
  font-weight: 500;
  color: #37352f;
}

.att-date-full {
  font-size: 11px;
  color: rgba(0, 0, 0, 0.4);
}

.btn-attendance {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: #37352f;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.1s;
}

.btn-attendance:hover:not(:disabled) {
  background: #1f1f1f;
}

.btn-attendance:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-attendance svg {
  width: 14px;
  height: 14px;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 24px;
  color: rgba(0, 0, 0, 0.4);
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

.empty-state.centered {
  padding: 48px 24px;
}

.empty-state.centered svg {
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
  opacity: 0.3;
}

.empty-state.centered span {
  display: block;
  margin-top: 4px;
  font-size: 13px;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 480px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: rgba(15, 15, 15, 0.05) 0px 0px 0px 1px, rgba(15, 15, 15, 0.1) 0px 5px 10px, rgba(15, 15, 15, 0.2) 0px 15px 40px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.modal-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #37352f;
  margin: 0;
}

.btn-close {
  width: 28px;
  height: 28px;
  border: none;
  background: rgba(0, 0, 0, 0.04);
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(0, 0, 0, 0.5);
}

.btn-close:hover {
  background: rgba(0, 0, 0, 0.08);
}

.btn-close svg {
  width: 16px;
  height: 16px;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.detail-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 16px;
}

.detail-row label {
  font-size: 11px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.4);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-row span,
.detail-row a {
  font-size: 14px;
  color: #37352f;
}

.detail-row a {
  color: #2563eb;
  text-decoration: none;
}

.detail-row a:hover {
  text-decoration: underline;
}

.notes-section {
  margin-top: 20px;
}

.notes-section label {
  display: block;
  font-size: 11px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.4);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.notes-section textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  box-sizing: border-box;
}

.notes-section textarea:focus {
  outline: none;
  border-color: #37352f;
  box-shadow: 0 0 0 2px rgba(55, 53, 47, 0.1);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 16px 20px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.btn-secondary,
.btn-primary {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.1s;
}

.btn-secondary {
  background: rgba(0, 0, 0, 0.04);
  color: #37352f;
}

.btn-secondary:hover {
  background: rgba(0, 0, 0, 0.08);
}

.btn-primary {
  background: #37352f;
  color: white;
}

.btn-primary:hover {
  background: #1f1f1f;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 768px) {
  .class-details-view {
    padding: 20px 0;
  }

  .page-title {
    font-size: 28px;
  }

  .content-grid {
    grid-template-columns: 1fr;
  }

  .stats-row {
    flex-wrap: wrap;
  }

  .stat-card {
    min-width: calc(50% - 6px);
  }

  .attendance-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .btn-attendance {
    width: 100%;
    justify-content: center;
  }
}
</style>
