<template>
  <div class="dashboard-page">
    <!-- Page Header -->
    <div class="page-header">
      <h1 class="page-title">Dashboard</h1>
      <p class="page-subtitle">Welcome back, {{ userName }}</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading your classes...</p>
    </div>

    <!-- No Classes State -->
    <div v-else-if="myClasses.length === 0" class="empty-state">
      <svg viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="20" stroke="currentColor" stroke-width="2"/>
        <path d="M16 24L22 30L32 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <h3>No Classes Assigned</h3>
      <p>You don't have any classes assigned yet. Please contact an administrator.</p>
    </div>

    <!-- Main Content -->
    <template v-else>
      <!-- Stats Row -->
      <div class="stats-row">
        <div class="stat-card">
          <span class="stat-value">{{ myClasses.length }}</span>
          <span class="stat-label">Total Classes</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ totalStudents }}</span>
          <span class="stat-label">Total Students</span>
        </div>
        <div class="stat-card">
          <span class="stat-value">{{ weekSessions }}</span>
          <span class="stat-label">This Week</span>
        </div>
      </div>

      <!-- Class Cards -->
      <div class="section">
        <div class="section-header">
          <h2 class="section-title">My Classes</h2>
        </div>
        <div class="class-cards">
          <div
            v-for="cls in myClasses"
            :key="cls.class.id"
            class="class-card"
            @click="viewClass(cls.class.id)"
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
              <!-- Default Icon -->
              <svg v-else viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/>
                <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.5"/>
              </svg>
            </div>
            <div class="class-info">
              <span class="class-name">{{ cls.class.yearLevel }} {{ cls.subject.name }}</span>
              <span class="class-schedule">{{ formatSchedule(cls.class.dayOfWeek, cls.class.startTime) }}</span>
            </div>
            <span class="class-students">{{ cls.enrollmentCount }} students</span>
          </div>
        </div>
      </div>

      <!-- Upcoming Sessions -->
      <div class="section">
        <div class="section-header">
          <h2 class="section-title">Upcoming Sessions</h2>
        </div>
        <div class="sessions-list" v-if="upcomingSessions.length > 0">
          <div
            v-for="session in upcomingSessions.slice(0, 5)"
            :key="session.id"
            class="session-item"
            @click="viewClass(session.classId)"
          >
            <div class="session-date">
              <span class="session-day">{{ formatSessionDay(session.scheduledAt) }}</span>
              <span class="session-month">{{ formatSessionMonth(session.scheduledAt) }}</span>
            </div>
            <div class="session-info">
              <span class="session-subject">{{ session.yearLevel }} {{ session.subjectName }}</span>
              <span class="session-time">{{ formatSessionDate(session.scheduledAt) }} · {{ formatSessionTime(session.scheduledAt) }}</span>
            </div>
            <span class="session-duration">{{ session.durationMinutes }} min</span>
          </div>
        </div>
        <div v-else class="empty-sessions">
          <p>No upcoming sessions scheduled</p>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { authApi } from '@/api/auth'
import { tutorApi, type TutorClass } from '@/api/tutor'

const router = useRouter()
const user = ref<any>(null)
const loading = ref(true)

interface Session {
  id: string
  classId: string  // ✅ CHANGED from courseOfferingId
  subjectName: string  // ✅ CHANGED from subject
  yearLevel: string  // ✅ NEW
  scheduledAt: string
  durationMinutes: number
  status: string
}

const myClasses = ref<TutorClass[]>([])
const upcomingSessions = ref<Session[]>([])

const userName = computed(() => {
  return user.value?.name || 'Tutor'
})

const totalStudents = computed(() => {
  return myClasses.value.reduce((sum, cls) => sum + cls.enrollmentCount, 0)  // ✅ CHANGED variable name
})

const weekSessions = computed(() => {
  const now = new Date()
  const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  return upcomingSessions.value.filter(s => {  // ✅ CHANGED from ses.value
    const sessionDate = new Date(s.scheduledAt)
    return sessionDate >= now && sessionDate <= weekFromNow
  }).length
})

onMounted(async () => {
  user.value = authApi.getCurrentUser()
  if (!user.value || user.value.role !== 'tutor') {
    router.push('/dashboard')
    return
  }
  await loadData()
})

async function loadData() {
  loading.value = true
  try {
    myClasses.value = await tutorApi.getMyClasses()
    await loadUpcomingSessions()
  } catch (error) {
    console.error('Failed to load classes:', error)
  } finally {
    loading.value = false
  }
}

async function loadUpcomingSessions() {
  const now = new Date()
  const sessionPromises = myClasses.value.map(async (cls) => {  // ✅ CHANGED from myCourseOfferings
    try {
      const details = await tutorApi.getClassDetails(cls.class.id)  // ✅ CHANGED: use cls.class.id
      return details.sessions
        .filter((s: any) => new Date(s.scheduledAt) > now && s.status === 'scheduled')
        .map((s: any) => ({
          ...s,
          classId: cls.class.id,  // ✅ CHANGED from courseOfferingId
          subjectName: cls.subject.name,  // ✅ CHANGED from subject
          yearLevel: cls.class.yearLevel,  // ✅ NEW
        }))
    } catch (error) {
      console.error(`Failed to load sessions for class ${cls.class.id}:`, error)  // ✅ CHANGED message
      return []
    }
  })

  const allSessions = await Promise.all(sessionPromises)
  upcomingSessions.value = allSessions
    .flat()
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
}

function formatSchedule(day: string, time: string): string {
  const days: Record<string, string> = {
    monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed',
    thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun'
  }
  return `${days[day?.toLowerCase()] || day} · ${time}`
}

function formatSessionDay(dateString: string): string {
  return new Date(dateString).getDate().toString()
}

function formatSessionMonth(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', { month: 'short' })
}

function formatSessionDate(dateString: string): string {
  const date = new Date(dateString)
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  if (date.toDateString() === today.toDateString()) {
    return 'Today'
  } else if (date.toDateString() === tomorrow.toDateString()) {
    return 'Tomorrow'
  } else {
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
  }
}

function formatSessionTime(dateString: string): string {
  return new Date(dateString).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function getSubjectColor(subjectName: string): string {  // ✅ CHANGED param name
  const lowered = subjectName?.toLowerCase() || ''
  if (lowered.includes('physics')) return 'purple'
  if (lowered.includes('chemistry')) return 'orange'
  if (lowered.includes('math')) return 'blue'
  if (lowered.includes('biology')) return 'green'
  if (lowered.includes('english')) return 'yellow'
  return 'gray'
}

function isSubject(subjectName: string, target: string): boolean {  // ✅ CHANGED param name
  return subjectName?.toLowerCase().includes(target.toLowerCase()) || false
}

function viewClass(classId: string) {  // ✅ CHANGED from viewCourseOffering
  router.push(`/tutor/classes/${classId}`)
}
</script>

<!-- styles stay exactly the same -->

<style scoped>
.dashboard-page {
  padding: 32px 0;
  max-width: 900px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* Page Header */
.page-header {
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

.page-subtitle {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.5);
  margin: 0;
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

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 24px;
  color: rgba(0, 0, 0, 0.4);
}

.empty-state svg {
  width: 64px;
  height: 64px;
  margin-bottom: 16px;
  opacity: 0.3;
}

.empty-state h3 {
  font-size: 18px;
  font-weight: 600;
  color: #37352f;
  margin: 0 0 8px 0;
}

.empty-state p {
  font-size: 14px;
  margin: 0;
}

/* Stats Row */
.stats-row {
  display: flex;
  gap: 12px;
  margin-bottom: 32px;
}

.stat-card {
  flex: 1;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 8px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #37352f;
}

.stat-label {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Sections */
.section {
  margin-bottom: 32px;
}

.section-header {
  margin-bottom: 16px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #37352f;
  margin: 0;
}

/* Class Cards */
.class-cards {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.class-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.1s;
}

.class-card:hover {
  background: rgba(0, 0, 0, 0.02);
  border-color: rgba(0, 0, 0, 0.1);
}

.class-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.class-icon svg {
  width: 20px;
  height: 20px;
}

.class-icon.purple { background: linear-gradient(135deg, #9b7ab0 0%, #b794c9 100%); }
.class-icon.blue { background: linear-gradient(135deg, #5a94c4 0%, #7ab3e0 100%); }
.class-icon.orange { background: linear-gradient(135deg, #e6a54d 0%, #f5c078 100%); }
.class-icon.green { background: linear-gradient(135deg, #6db387 0%, #8bc99e 100%); }
.class-icon.yellow { background: linear-gradient(135deg, #d4a941 0%, #f0c75e 100%); }
.class-icon.gray { background: linear-gradient(135deg, #8b8b8b 0%, #a8a8a8 100%); }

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
}

.class-schedule {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
}

.class-students {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
  background: rgba(0, 0, 0, 0.04);
  padding: 4px 10px;
  border-radius: 4px;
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
  gap: 14px;
  padding: 12px 16px;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.1s;
}

.session-item:hover {
  background: rgba(0, 0, 0, 0.02);
  border-color: rgba(0, 0, 0, 0.1);
}

.session-date {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 40px;
  padding: 6px 8px;
  background: rgba(0, 0, 0, 0.03);
  border-radius: 6px;
}

.session-day {
  font-size: 18px;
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
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.session-subject {
  font-size: 14px;
  font-weight: 500;
  color: #37352f;
}

.session-time {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
}

.session-duration {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
  background: rgba(0, 0, 0, 0.04);
  padding: 4px 10px;
  border-radius: 4px;
}

.empty-sessions {
  text-align: center;
  padding: 32px;
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 8px;
  color: rgba(0, 0, 0, 0.4);
  font-size: 14px;
}

.empty-sessions p {
  margin: 0;
}

/* Responsive */
@media (max-width: 768px) {
  .dashboard-page {
    padding: 20px 0;
  }

  .page-title {
    font-size: 28px;
  }

  .stats-row {
    flex-wrap: wrap;
  }

  .stat-card {
    min-width: calc(50% - 6px);
  }
}
</style>
