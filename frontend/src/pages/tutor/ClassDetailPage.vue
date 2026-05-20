<template>
  <div class="class-detail-page">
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

    <!-- Main Content -->
    <template v-else-if="classGroup">
      <!-- Class Card with Banner -->
      <div class="class-card">
        <div class="class-card-banner" :style="getBannerStyle()">
          <div class="banner-overlay"></div>
        </div>
        <div class="class-card-content">
          <div class="class-info">
            <h1 class="class-title">{{ getClassTitle() }}</h1>
            <p class="class-schedule">{{ formatScheduleDisplay() }}</p>
            <p class="class-term-dates">Term Dates: {{ formatDate(classGroup.termStartDate) }} - {{ formatDate(classGroup.termEndDate) }}</p>
          </div>
          <div class="class-location">
            <svg class="location-icon" viewBox="0 0 12 12" fill="none">
              <path d="M6 6.5C6.82843 6.5 7.5 5.82843 7.5 5C7.5 4.17157 6.82843 3.5 6 3.5C5.17157 3.5 4.5 4.17157 4.5 5C4.5 5.82843 5.17157 6.5 6 6.5Z" stroke="currentColor" stroke-width="1"/>
              <path d="M6 11C8 9 10 7.20914 10 5C10 2.79086 8.20914 1 6 1C3.79086 1 2 2.79086 2 5C2 7.20914 4 9 6 11Z" stroke="currentColor" stroke-width="1"/>
            </svg>
            <span>{{ classGroup.meetingLink ? 'Online' : 'TBD' }}</span>
          </div>
        </div>
      </div>

      <!-- Schedule Section -->
      <div class="schedule-card">
        <div class="schedule-header">
          <div class="schedule-title-row">
            <svg class="schedule-icon" viewBox="0 0 24 24" fill="none">
              <path d="M8 2V5" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M16 2V5" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M3.5 9.09H20.5" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M21 8.5V17C21 20 19.5 22 16 22H8C4.5 22 3 20 3 17V8.5C3 5.5 4.5 3.5 8 3.5H16C19.5 3.5 21 5.5 21 8.5Z" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span class="schedule-label">Schedule</span>
          </div>
          <div class="week-navigation">
            <button class="nav-arrow" @click="goToPreviousWeek" title="Previous week">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M15 19L8 12L15 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <span class="week-label-text" @click="goToCurrentWeek" :class="{ clickable: currentWeekOffset !== 0 }">{{ weekLabel }}</span>
            <button class="nav-arrow" @click="goToNextWeek" title="Next week">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M9 5L16 12L9 19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Schedule Grid -->
        <div class="schedule-grid">
          <div class="grid-body">
            <div
              v-for="(day, dayIndex) in days"
              :key="day.id"
              class="day-row"
              :class="{ 'is-today': isToday(dayIndex) }"
            >
              <div class="day-label">
                <span class="day-name">{{ day.label }}</span>
              </div>
              <div class="time-slots-row">
                <div
                  v-for="hour in timeSlots"
                  :key="hour"
                  class="time-slot"
                ></div>
                <!-- Class block -->
                <div
                  v-if="isClassOnDay(day.id, dayIndex)"
                  class="class-block"
                  :style="getClassBlockPosition()"
                ></div>
              </div>
            </div>
          </div>

          <!-- Time Labels at Bottom -->
          <div class="time-labels-footer">
            <div class="day-label-spacer"></div>
            <div class="time-labels-row">
              <span v-for="hour in timeSlots" :key="'label-' + hour" class="time-label">
                {{ formatHour(hour) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Cards Grid -->
      <div class="bottom-grid">
        <!-- Enrolled Students Card -->
        <div class="info-card enrolled-card">
          <div class="card-header-row">
            <div>
              <h3 class="card-title">Students</h3>
              <p class="card-subtitle">{{ enrolledStudents.length }}/{{ classGroup.maxCapacity }} enrolled</p>
            </div>
          </div>

          <!-- Enrolled Students List -->
          <div class="students-list">
            <div
              v-for="student in enrolledStudents.slice(0, 4)"
              :key="student.id"
              class="student-item"
            >
              <div class="student-avatar">{{ student.name.charAt(0) }}</div>
              <div class="student-info">
                <strong>{{ student.name }}</strong>
                <span class="student-email">{{ student.email }}</span>
              </div>
            </div>
            <div v-if="enrolledStudents.length === 0" class="empty-students">
              <p>No students enrolled yet</p>
            </div>
          </div>
        </div>

        <!-- Class Sessions Card -->
        <div class="info-card sessions-card">
          <h3 class="card-title">Class Sessions</h3>
          <div class="sessions-list" v-if="upcomingSessions.length > 0">
            <div
              v-for="session in upcomingSessions.slice(0, 4)"
              :key="session.id"
              class="session-item"
              @click="viewSession(session)"
            >
              <div class="session-date-box">
                <span class="session-day">{{ formatSessionDay(session.scheduledAt) }}</span>
                <span class="session-month">{{ formatSessionMonth(session.scheduledAt) }}</span>
              </div>
              <div class="session-info">
                <span class="session-time">{{ formatSessionTime(session.scheduledAt) }}</span>
                <span class="session-duration">{{ session.durationMinutes }} min</span>
              </div>
              <span :class="['session-status', session.status]">
                {{ session.status }}
              </span>
            </div>
          </div>
          <div v-else class="empty-sessions">
            <p>No upcoming sessions</p>
          </div>
        </div>
      </div>

      <!-- Attendance Section -->
      <div class="info-card attendance-card">
        <div class="card-header-row">
          <div>
            <h3 class="card-title">Attendance</h3>
            <p class="card-subtitle">Mark attendance for past and current sessions</p>
          </div>
        </div>

        <div class="attendance-sessions-list" v-if="attendanceSessions.length > 0">
          <!-- This Week Section -->
          <div class="attendance-group" v-if="thisWeekSessions.length > 0">
            <div class="attendance-group-header">
              <h4 class="group-title">This Week</h4>
              <span class="group-count">{{ thisWeekSessions.length }} {{ thisWeekSessions.length === 1 ? 'session' : 'sessions' }}</span>
            </div>
            <div class="attendance-group-sessions">
              <div
                v-for="session in thisWeekSessions"
                :key="session.id"
                class="attendance-session-item"
              >
                <div class="attendance-session-info">
                  <div class="session-date-box">
                    <span class="session-day">{{ formatSessionDay(session.scheduledAt) }}</span>
                    <span class="session-month">{{ formatSessionMonth(session.scheduledAt) }}</span>
                  </div>
                  <div class="session-details">
                    <span class="session-time">{{ formatSessionTime(session.scheduledAt) }}</span>
                    <span class="session-date-full">{{ formatSessionDate(session.scheduledAt) }}</span>
                  </div>
                </div>
                <button
                  class="btn-mark-attendance"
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
          </div>

          <!-- Archive Section -->
          <div class="attendance-group" v-if="archiveSessions.length > 0">
            <div class="attendance-group-header" @click="showArchive = !showArchive">
              <h4 class="group-title">Archive</h4>
              <div class="archive-header-right">
                <span class="group-count">{{ archiveSessions.length }} {{ archiveSessions.length === 1 ? 'session' : 'sessions' }}</span>
                <svg 
                  class="expand-icon" 
                  :class="{ 'expanded': showArchive }"
                  viewBox="0 0 20 20" 
                  fill="none"
                >
                  <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
            </div>
            <div class="attendance-group-sessions" v-show="showArchive">
              <div
                v-for="session in archiveSessions"
                :key="session.id"
                class="attendance-session-item"
              >
                <div class="attendance-session-info">
                  <div class="session-date-box">
                    <span class="session-day">{{ formatSessionDay(session.scheduledAt) }}</span>
                    <span class="session-month">{{ formatSessionMonth(session.scheduledAt) }}</span>
                  </div>
                  <div class="session-details">
                    <span class="session-time">{{ formatSessionTime(session.scheduledAt) }}</span>
                    <span class="session-date-full">{{ formatSessionDate(session.scheduledAt) }}</span>
                  </div>
                </div>
                <button
                  class="btn-mark-attendance"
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
          </div>
        </div>
        <div v-else class="empty-attendance">
          <svg viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="20" stroke="currentColor" stroke-width="2"/>
            <path d="M16 24L22 30L32 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <p>No sessions available for attendance</p>
          <span>Sessions will appear here once they are scheduled</span>
        </div>
      </div>
    </template>

    <!-- Session Detail Modal -->
    <div v-if="viewingSession" class="modal-overlay" @click="closeSessionModal">
      <div class="modal-content session-modal" @click.stop>
        <div class="modal-header">
          <h3>Session Details</h3>
          <button @click="closeSessionModal" class="btn-close">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <div class="modal-body">
          <div class="session-detail-info">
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
          </div>

          <div class="session-notes-section">
            <label>Session Notes</label>
            <textarea
              v-model="sessionNotes"
              placeholder="Add notes about this session..."
              rows="5"
              class="notes-textarea"
            ></textarea>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="closeSessionModal" class="btn-cancel">Close</button>
          <button @click="saveSessionNotes" class="btn-submit" :disabled="submitting">
            {{ submitting ? 'Saving...' : 'Save Notes' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Attendance Modal -->
    <AttendanceModal
      v-if="showAttendanceModal && currentSession && classGroup"
      :session="currentSession"
      :class-group="classGroup"
      :students="studentsForAttendance"
      :api-method="tutorApi.markAttendance"
      :get-attendance-method="tutorApi.getSessionAttendance"
      @close="closeAttendanceModal"
      @saved="handleAttendanceSaved"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authApi } from '@/api/auth'
import { tutorApi } from '@/api/tutor'
import AttendanceModal from '@/components/modals/AttendanceModal.vue'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const error = ref('')
const submitting = ref(false)
const classGroup = ref<any>(null)
const sessions = ref<any[]>([])
const enrolledStudents = ref<any[]>([])
const showAttendanceModal = ref(false)
const currentSession = ref<any>(null)
const viewingSession = ref<any>(null)
const sessionNotes = ref('')
const currentWeekOffset = ref(0)
const showArchive = ref(false)

const days = [
  { id: 'monday', label: 'Monday' },
  { id: 'tuesday', label: 'Tuesday' },
  { id: 'wednesday', label: 'Wednesday' },
  { id: 'thursday', label: 'Thursday' },
  { id: 'friday', label: 'Friday' },
  { id: 'saturday', label: 'Saturday' },
  { id: 'sunday', label: 'Sunday' },
]

const timeSlots = computed(() => {
  return Array.from({ length: 13 }, (_, i) => 9 + i)
})

const classGroupId = computed(() => route.params.id as string)

onMounted(async () => {
  const user = authApi.getCurrentUser()
  if (!user || user.role !== 'tutor') {
    router.push('/dashboard')
    return
  }

  await loadClassDetails()
})

const loadClassDetails = async () => {
  loading.value = true
  error.value = ''
  try {
    const data = await tutorApi.getClassDetails(classGroupId.value)
    classGroup.value = data
    sessions.value = data.sessions
    enrolledStudents.value = data.enrolledStudents
  } catch (err: any) {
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
  // Include sessions that are scheduled or completed (past, current, or today)
  return sessions.value
    .filter(s => {
      const sessionDate = new Date(s.scheduledAt)
      const sessionEnd = new Date(sessionDate.getTime() + (s.durationMinutes || 120) * 60000)
      // Include sessions that have started (session date is today or in the past)
      // and are scheduled or completed status
      return (sessionDate <= now || sessionEnd <= now) && (s.status === 'scheduled' || s.status === 'completed')
    })
    .sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime()) // Most recent first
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

const getClassTitle = () => {
  if (!classGroup.value) return ''
  
  // ✅ FIXED: Add safe checks
  const { subject, description } = classGroup.value
  
  if (!subject) return description || ''
  
  return description ? `${description} ${subject}` : subject
}

// Default banner image
const defaultBannerImage = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80'

// Get banner style based on subject
const getBannerStyle = () => {
  if (!classGroup.value) return {}

  // ✅ FIXED: Add optional chaining and fallback
  const subject = classGroup.value?.subject?.toLowerCase() || ''

  const subjectImages: Record<string, { image: string; gradient: string }> = {
    physics: {
      image: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=800&q=80',
      gradient: 'linear-gradient(135deg, rgba(74, 144, 217, 0.6) 0%, rgba(52, 103, 158, 0.7) 100%)',
    },
    chemistry: {
      image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&q=80',
      gradient: 'linear-gradient(135deg, rgba(80, 200, 120, 0.45) 0%, rgba(46, 139, 87, 0.55) 100%)',
    },
  }

  const defaultGradient = 'linear-gradient(135deg, rgba(131, 50, 46, 0.55) 0%, rgba(169, 68, 66, 0.7) 100%)'
  const subjectConfig = subjectImages[subject]
  const imageUrl = subjectConfig?.image || defaultBannerImage
  const gradient = subjectConfig?.gradient || defaultGradient

  return {
    backgroundImage: `${gradient}, url("${imageUrl}")`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }
}

const formatScheduleDisplay = () => {
  if (!classGroup.value) return ''
  
  // ✅ FIXED: Add safe checks for all nested properties
  const { dayOfWeek, startTime, durationMinutes } = classGroup.value
  
  if (!dayOfWeek || !startTime || !durationMinutes) return ''
  
  const dayName = dayOfWeek.charAt(0).toUpperCase() + dayOfWeek.slice(1)

  const [hours, minutes] = startTime.split(':').map(Number)
  const startDate = new Date()
  startDate.setHours(hours, minutes, 0)
  const endDate = new Date(startDate.getTime() + durationMinutes * 60000)

  const formatTime = (date: Date) => {
    const h = date.getHours()
    const m = date.getMinutes()
    const ampm = h >= 12 ? 'pm' : 'am'
    const hour = h % 12 || 12
    return m === 0 ? `${hour}:${m.toString().padStart(2, '0')}${ampm}` : `${hour}:${m.toString().padStart(2, '0')}${ampm}`
  }

  return `${dayName}  ${formatTime(startDate)} - ${formatTime(endDate)}`
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const formatSessionDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const formatSessionDay = (dateString: string) => {
  return new Date(dateString).getDate().toString()
}

const formatSessionMonth = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', { month: 'short' })
}

const formatSessionTime = (dateString: string) => {
  return new Date(dateString).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

// Week navigation
const goToPreviousWeek = () => {
  currentWeekOffset.value--
}

const goToNextWeek = () => {
  currentWeekOffset.value++
}

const goToCurrentWeek = () => {
  currentWeekOffset.value = 0
}

const getWeekStartDate = computed(() => {
  const today = new Date()
  const dayOfWeek = today.getDay()
  const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const monday = new Date(today)
  monday.setDate(today.getDate() + daysToMonday + (currentWeekOffset.value * 7))
  monday.setHours(0, 0, 0, 0)
  return monday
})

const getWeekEndDate = computed(() => {
  const endDate = new Date(getWeekStartDate.value)
  endDate.setDate(endDate.getDate() + 6)
  return endDate
})

const isToday = (dayIndex: number) => {
  if (currentWeekOffset.value !== 0) return false
  const today = new Date()
  const date = new Date(getWeekStartDate.value)
  date.setDate(date.getDate() + dayIndex)
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  )
}

const weekLabel = computed(() => {
  if (currentWeekOffset.value === 0) {
    return 'This Week'
  } else if (currentWeekOffset.value === -1) {
    return 'Last Week'
  } else if (currentWeekOffset.value === 1) {
    return 'Next Week'
  } else {
    const startDate = getWeekStartDate.value
    const endDate = getWeekEndDate.value
    const startMonth = startDate.toLocaleDateString('en-US', { month: 'short' })
    const endMonth = endDate.toLocaleDateString('en-US', { month: 'short' })
    const startDay = startDate.getDate()
    const endDay = endDate.getDate()

    if (startMonth === endMonth) {
      return `${startMonth} ${startDay} - ${endDay}`
    } else {
      return `${startMonth} ${startDay} - ${endMonth} ${endDay}`
    }
  }
})

const isClassOnDay = (dayId: string, dayIndex: number) => {
  if (!classGroup.value || !classGroup.value.dayOfWeek) return false

  if (classGroup.value.dayOfWeek.toLowerCase() !== dayId) {
    return false
  }

  const displayDate = new Date(getWeekStartDate.value)
  displayDate.setDate(displayDate.getDate() + dayIndex)
  displayDate.setHours(0, 0, 0, 0)

  const hasSession = sessions.value.some(session => {
    const sessionDate = new Date(session.scheduledAt)
    sessionDate.setHours(0, 0, 0, 0)
    return sessionDate.getTime() === displayDate.getTime()
  })

  return hasSession
}

const getClassBlockPosition = () => {
  if (!classGroup.value) return { display: 'none' }

  const [hours, minutes] = classGroup.value.startTime.split(':').map(Number)
  const startHour = hours + minutes / 60
  const durationHours = classGroup.value.durationMinutes / 60

  const totalHours = 12
  const startOffset = startHour - 9
  const leftPercent = (startOffset / totalHours) * 100
  const widthPercent = (durationHours / totalHours) * 100

  return {
    left: `${leftPercent}%`,
    width: `${widthPercent}%`,
  }
}

const formatHour = (hour: number) => {
  const ampm = hour >= 12 ? 'pm' : 'am'
  const displayHour = hour % 12 || 12
  return `${displayHour}${ampm}`
}

const viewSession = (session: any) => {
  viewingSession.value = session
  sessionNotes.value = session.notes || ''
}

const closeSessionModal = () => {
  viewingSession.value = null
  sessionNotes.value = ''
}

const saveSessionNotes = async () => {
  if (!viewingSession.value) return

  submitting.value = true
  try {
    await tutorApi.updateSessionNotes(viewingSession.value.id, sessionNotes.value)

    const sessionIndex = sessions.value.findIndex(s => s.id === viewingSession.value.id)
    if (sessionIndex !== -1) {
      sessions.value[sessionIndex].notes = sessionNotes.value
    }

    alert('Notes saved successfully!')
    closeSessionModal()
  } catch (error: any) {
    alert(error.response?.data?.error || 'Failed to save notes')
  } finally {
    submitting.value = false
  }
}

const studentsForAttendance = computed(() => {
  if (!enrolledStudents.value || !Array.isArray(enrolledStudents.value)) {
    return []
  }
  return enrolledStudents.value.map(student => ({
    id: student.studentId,
    name: student.name,
    email: student.email,
    enrollmentId: student.enrollmentId  // ✅ Include this
  }))
})

const openAttendanceModal = (session: any) => {
  currentSession.value = session
  showAttendanceModal.value = true
}

const closeAttendanceModal = () => {
  showAttendanceModal.value = false
  currentSession.value = null
}

const handleAttendanceSaved = async () => {
  await loadClassDetails()
  closeAttendanceModal()
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

.class-detail-page {
  font-family: 'Poppins', sans-serif;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

/* Loading & Error States */
.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 16px;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid rgba(131, 50, 46, 0.2);
  border-top-color: #83322e;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-container p {
  color: #f44336;
  font-size: 16px;
}

.btn-retry {
  padding: 10px 24px;
  background: #83322e;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

/* Class Card */
.class-card {
  position: relative;
  background: white;
  border-radius: 15px;
  overflow: hidden;
  height: 260px;
}

.class-card-banner {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 170px;
  background-repeat: no-repeat;
}

.banner-overlay {
  position: absolute;
  inset: 0;
  background: rgba(137, 57, 53, 0.2);
}

.class-card-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px 24px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.class-info {
  flex: 1;
}

.class-title {
  font-size: 15px;
  font-weight: 700;
  color: #333;
  margin: 0 0 4px 0;
}

.class-schedule {
  font-size: 10px;
  font-weight: 600;
  color: #bfbfbf;
  margin: 0;
}

.class-term-dates {
  font-size: 10px;
  font-weight: 600;
  color: #bfbfbf;
  margin: 4px 0 0 0;
}

.class-location {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: 16px;
}

.location-icon {
  width: 12px;
  height: 12px;
  color: #727272;
}

.class-location span {
  font-size: 8px;
  font-weight: 500;
  color: #727272;
}

/* Schedule Card */
.schedule-card {
  background: white;
  border-radius: 15px;
  padding: 24px;
}

.schedule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.schedule-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.schedule-icon {
  width: 24px;
  height: 24px;
  color: #bfbfbf;
}

.schedule-label {
  font-size: 13px;
  font-weight: 700;
  color: #727272;
}

.week-navigation {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-arrow {
  width: 24px;
  height: 24px;
  border: none;
  background: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-arrow svg {
  width: 20px;
  height: 20px;
  color: #333;
}

.nav-arrow:hover svg {
  color: #83322e;
}

.week-label-text {
  font-size: 15px;
  color: #000;
  min-width: 90px;
  text-align: center;
}

.week-label-text.clickable {
  cursor: pointer;
  color: #83322e;
  text-decoration: underline;
}

/* Schedule Grid */
.schedule-grid {
  display: flex;
  flex-direction: column;
}

.grid-body {
  display: flex;
  flex-direction: column;
}

.day-row {
  display: flex;
  align-items: center;
  height: 27px;
}

.day-row.is-today .day-name {
  color: #83322e;
  font-weight: 600;
}

.day-label {
  width: 80px;
  flex-shrink: 0;
}

.day-name {
  font-size: 12px;
  color: #727272;
}

.time-slots-row {
  flex: 1;
  display: flex;
  position: relative;
  height: 100%;
  border-bottom: 1px solid #f0f0f0;
}

.time-slot {
  flex: 1;
  border-right: 1px solid #f0f0f0;
  height: 100%;
}

.time-slot:last-of-type {
  border-right: none;
}

.class-block {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  height: 8px;
  background: #83322e;
  border-radius: 20px;
}

.time-labels-footer {
  display: flex;
  margin-top: 8px;
}

.day-label-spacer {
  width: 80px;
  flex-shrink: 0;
}

.time-labels-row {
  flex: 1;
  display: flex;
}

.time-label {
  flex: 1;
  font-size: 10px;
  color: #000;
  text-align: center;
}

/* Bottom Grid */
.bottom-grid {
  display: grid;
  grid-template-columns: 328px 1fr;
  gap: 28px;
}

.info-card {
  background: white;
  border-radius: 15px;
  padding: 24px;
  min-height: 260px;
}

.card-title {
  font-size: 13px;
  font-weight: 700;
  color: #94a3b8;
  margin: 0 0 4px 0;
}

.card-subtitle {
  font-size: 9px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.65);
  margin: 0;
}

.card-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

/* Students List */
.students-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.student-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #fafafa;
  border-radius: 10px;
}

.student-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(131, 50, 46, 0.8) 0%, rgba(169, 68, 66, 0.8) 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 700;
  flex-shrink: 0;
}

.student-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.student-info strong {
  font-size: 13px;
  color: rgba(0, 0, 0, 0.65);
}

.student-email {
  font-size: 11px;
  color: #727272;
}

.empty-students {
  text-align: center;
  padding: 32px 20px;
  color: #999;
  font-size: 13px;
}

/* Sessions Card */
.sessions-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
}

.session-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  background: #fafafa;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.session-item:hover {
  background: white;
  border: 1px solid #83322e;
}

.session-date-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 45px;
  padding: 6px;
  background: white;
  border-radius: 6px;
  border: 1px solid #e0e0e0;
}

.session-day {
  font-size: 16px;
  font-weight: 700;
  color: #83322e;
  line-height: 1;
}

.session-month {
  font-size: 10px;
  color: #727272;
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
  font-weight: 600;
  color: rgba(0, 0, 0, 0.65);
}

.session-duration {
  font-size: 11px;
  color: #727272;
}

.session-status {
  padding: 4px 10px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 600;
  text-transform: capitalize;
}

.session-status.scheduled {
  background: rgba(74, 144, 217, 0.15);
  color: #4a90d9;
}

.session-status.completed {
  background: rgba(76, 175, 80, 0.12);
  color: rgba(76, 175, 80, 0.8);
}

.session-status.cancelled {
  background: rgba(244, 67, 54, 0.15);
  color: #f44336;
}

.empty-sessions {
  text-align: center;
  padding: 40px 20px;
  color: #999;
  font-size: 13px;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h3 {
  font-size: 20px;
  font-weight: 600;
  color: #000;
  margin: 0;
}

.btn-close {
  width: 32px;
  height: 32px;
  border: none;
  background: #f5f5f5;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-close svg {
  width: 18px;
  height: 18px;
  color: #666;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.session-detail-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.detail-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-row label {
  font-size: 12px;
  font-weight: 600;
  color: #727272;
  text-transform: uppercase;
}

.detail-row span,
.detail-row a {
  font-size: 14px;
  color: #000;
}

.detail-row a {
  color: #82312d;
  text-decoration: none;
}

.session-notes-section label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #727272;
  text-transform: uppercase;
  margin-bottom: 8px;
}

.notes-textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  resize: vertical;
}

.notes-textarea:focus {
  outline: none;
  border-color: #82312d;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 24px;
  border-top: 1px solid #e0e0e0;
}

.btn-cancel,
.btn-submit {
  padding: 10px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-submit {
  background: #82312d;
  color: white;
}

.btn-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Attendance Section */
.attendance-card {
  margin-top: 28px;
  width: 100%;
  max-width: 100%;
}

.attendance-sessions-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-top: 16px;
}

.attendance-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.attendance-group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 2px solid #f0f0f0;
  margin-bottom: 4px;
  cursor: default;
}

.attendance-group:has(.archive-header-right) .attendance-group-header {
  cursor: pointer;
  transition: opacity 0.2s;
}

.attendance-group:has(.archive-header-right) .attendance-group-header:hover {
  opacity: 0.8;
}

.archive-header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.expand-icon {
  width: 16px;
  height: 16px;
  color: #94a3b8;
  transition: transform 0.2s;
}

.expand-icon.expanded {
  transform: rotate(180deg);
}

.group-title {
  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.65);
  margin: 0;
  letter-spacing: -0.3px;
}

.group-count {
  font-family: 'Poppins', sans-serif;
  font-size: 12px;
  font-weight: 500;
  color: #94a3b8;
  background: rgba(0, 0, 0, 0.02);
  padding: 4px 10px;
  border-radius: 12px;
}

.attendance-group-sessions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.attendance-session-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: #fafafa;
  border-radius: 10px;
  border: 1px solid #e0e0e0;
  transition: all 0.2s;
}

.attendance-session-item:hover {
  background: white;
  border-color: #83322e;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.attendance-session-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.attendance-session-info .session-date-box {
  min-width: 45px;
}

.attendance-session-info .session-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.session-date-full {
  font-size: 11px;
  color: #94a3b8;
  font-weight: 400;
}

.btn-mark-attendance {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background: rgba(131, 50, 46, 0.8);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-family: 'Poppins', sans-serif;
}

.btn-mark-attendance:hover:not(:disabled) {
  background: rgba(131, 50, 46, 0.9);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(131, 50, 46, 0.3);
}

.btn-mark-attendance:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: #a0a0a0;
}

.btn-mark-attendance svg {
  width: 16px;
  height: 16px;
}

.empty-attendance {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
  gap: 12px;
}

.empty-attendance svg {
  width: 64px;
  height: 64px;
  color: #94a3b8;
  opacity: 0.5;
}

.empty-attendance p {
  font-size: 15px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.65);
  margin: 0;
}

.empty-attendance span {
  font-size: 13px;
  color: #94a3b8;
}

/* Responsive */
@media (max-width: 900px) {
  .bottom-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .class-card {
    height: auto;
    min-height: 220px;
  }

  .class-card-banner {
    height: 130px;
  }

  .schedule-card {
    padding: 16px;
    overflow-x: auto;
  }

  .schedule-grid {
    min-width: 500px;
  }

  .day-label {
    width: 70px;
  }

  .day-label-spacer {
    width: 70px;
  }

  .attendance-session-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .btn-mark-attendance {
    width: 100%;
    justify-content: center;
  }
}
</style>