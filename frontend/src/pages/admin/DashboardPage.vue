<template>
  <div class="dashboard">
    <!-- Greeting Header -->
    <h1 class="greeting">{{ greeting }}</h1>

    <!-- Recent Activity Section -->
    <div class="section">
      <div class="section-header">
        <svg class="section-icon" viewBox="0 0 24 24" fill="none">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span class="section-title">Recent activity</span>
      </div>
      <div v-if="recentActivities.length > 0" class="cards-scroll-container">
        <div class="cards-row">
          <div v-for="activity in recentActivities.slice(0, 8)" :key="activity.id" class="activity-card" @click="handleActivityClick(activity)">
            <div class="activity-icon" :class="activity.type">
              <svg v-if="activity.type === 'student'" viewBox="0 0 24 24" fill="none">
                <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" stroke-width="2"/>
                <circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="2"/>
              </svg>
              <svg v-else-if="activity.type === 'enrollment'" viewBox="0 0 24 24" fill="none">
                <path d="M9 11L12 14L22 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M21 12V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <svg v-else-if="activity.type === 'tutor'" viewBox="0 0 24 24" fill="none">
                <path d="M22 10V6C22 5.46957 21.7893 4.96086 21.4142 4.58579C21.0391 4.21071 20.5304 4 20 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V10" stroke="currentColor" stroke-width="2"/>
                <path d="M12 12L2 7V17C2 17.5304 2.21071 18.0391 2.58579 18.4142C2.96086 18.7893 3.46957 19 4 19H20C20.5304 19 21.0391 18.7893 21.4142 18.4142C21.7893 18.0391 22 17.5304 22 17V7L12 12Z" stroke="currentColor" stroke-width="2"/>
              </svg>
              <svg v-else-if="activity.type === 'class'" viewBox="0 0 24 24" fill="none">
                <path d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20" stroke="currentColor" stroke-width="2"/>
                <path d="M6.5 2H20V22H6.5C5.83696 22 5.20107 21.7366 4.73223 21.2678C4.26339 20.7989 4 20.163 4 19.5V4.5C4 3.83696 4.26339 3.20107 4.73223 2.73223C5.20107 2.26339 5.83696 2 6.5 2Z" stroke="currentColor" stroke-width="2"/>
              </svg>
            </div>
            <div class="activity-content">
              <span class="activity-description">{{ activity.description }}</span>
              <span class="activity-time">{{ formatActivityTime(activity.timestamp) }}</span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty-activity">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>No recent activity</span>
      </div>
    </div>

    <!-- Quick Actions Section -->
    <div class="section">
      <div class="section-header">
        <svg class="section-icon alert" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
          <path d="M12 8V12M12 16H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <span class="section-title">Quick actions</span>
        <span v-if="totalPending > 0" class="pending-badge">{{ totalPending }}</span>
      </div>
      <div v-if="totalPending > 0" class="cards-scroll-container">
        <div class="cards-row">
          <template v-if="pendingTutors.length > 0">
            <div v-for="tutor in pendingTutors.slice(0, 4)" :key="tutor.id" class="actionable-card">
              <div class="actionable-header">
                <div class="pending-avatar tutor">{{ tutor.name.charAt(0).toUpperCase() }}</div>
                <div class="pending-info">
                  <span class="pending-name">{{ tutor.name }}</span>
                  <span class="pending-type">Tutor application</span>
                  <span class="pending-date">Applied {{ formatDate(tutor.createdAt) }}</span>
                </div>
              </div>
              <div class="action-buttons">
                <button 
                  class="action-btn approve-btn" 
                  @click.stop="handleApproveTutor(tutor.id)"
                  :disabled="processingApprovals.has(tutor.id)"
                >
                  <svg v-if="!processingApprovals.has(tutor.id)" viewBox="0 0 24 24" fill="none">
                    <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <div v-else class="mini-spinner"></div>
                  <span>Approve</span>
                </button>
                <button 
                  class="action-btn reject-btn" 
                  @click.stop="handleRejectTutor(tutor.id)"
                  :disabled="processingApprovals.has(tutor.id)"
                >
                  <svg v-if="!processingApprovals.has(tutor.id)" viewBox="0 0 24 24" fill="none">
                    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <div v-else class="mini-spinner"></div>
                  <span>Reject</span>
                </button>
              </div>
            </div>
          </template>

          <template v-if="pendingEnrollments.length > 0">
            <div v-for="enrollment in pendingEnrollments.slice(0, 4)" :key="enrollment.id" class="actionable-card">
              <div class="actionable-header">
                <div class="pending-avatar student">{{ enrollment.studentName.charAt(0).toUpperCase() }}</div>
                <div class="pending-info">
                  <span class="pending-name">{{ enrollment.studentName }}</span>
                  <span class="pending-type">Enrollment request</span>
                  <span class="pending-date">{{ enrollment.subjectName }} {{ enrollment.yearLevel }}</span>
                </div>
              </div>
              <div class="action-buttons">
                <button 
                  class="action-btn approve-btn" 
                  @click.stop="handleApproveEnrollment(enrollment.classId, enrollment.id)"
                  :disabled="processingApprovals.has(enrollment.id)"
                >
                  <svg v-if="!processingApprovals.has(enrollment.id)" viewBox="0 0 24 24" fill="none">
                    <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <div v-else class="mini-spinner"></div>
                  <span>Approve</span>
                </button>
                <button 
                  class="action-btn reject-btn" 
                  @click.stop="handleRejectEnrollment(enrollment.classId, enrollment.id)"
                  :disabled="processingApprovals.has(enrollment.id)"
                >
                  <svg v-if="!processingApprovals.has(enrollment.id)" viewBox="0 0 24 24" fill="none">
                    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <div v-else class="mini-spinner"></div>
                  <span>Reject</span>
                </button>
              </div>
            </div>
          </template>
        </div>
      </div>
      <div v-else class="empty-quick-actions">
        <svg viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.5"/>
          <path d="M12 8V12M12 16H12.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <span>No pending actions</span>
      </div>
    </div>

    <!-- Today's Schedule Section -->
    <div class="section">
      <div class="section-header">
        <svg class="section-icon" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/>
          <path d="M16 2V6M8 2V6M3 10H21" stroke="currentColor" stroke-width="2"/>
        </svg>
        <span class="section-title">Today's classes</span>
        <span class="section-date">{{ todayFormatted }}</span>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <span>Loading...</span>
      </div>

      <div v-else-if="todaysClasses.length > 0" class="schedule-list">
        <div
          v-for="cls in todaysClasses.slice(0, 5)"
          :key="cls.id"
          class="schedule-item"
          @click="goToClass(cls.id)"
        >
          <div class="schedule-time">{{ formatTime(cls.startTime) }}</div>
          <div class="schedule-details">
            <span class="schedule-subject">{{ cls.yearLevel }} {{ cls.subjectName }}</span>
            <span class="schedule-tutor">{{ cls.tutorName || 'Unassigned' }}</span>
          </div>
          <div class="schedule-badge">{{ cls.enrollmentCount || 0 }}/{{ cls.maxCapacity }}</div>
        </div>
      </div>

      <div v-else class="empty-schedule">
        <svg viewBox="0 0 24 24" fill="none">
          <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.5"/>
          <path d="M16 2V6M8 2V6M3 10H21" stroke="currentColor" stroke-width="1.5"/>
        </svg>
        <span>No classes scheduled for today</span>
      </div>
    </div>

    <!-- Performance Section with Two Panels -->
    <div class="section">
      <div class="section-header">
        <svg class="section-icon" viewBox="0 0 24 24" fill="none">
          <path d="M18 20V10M12 20V4M6 20V14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span class="section-title">Performance</span>
      </div>

      <div class="two-panel-layout">
        <!-- Left Panel: Capacity -->
        <div class="panel-card">
          <div class="panel-icon capacity">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M22 12H18L15 21L9 3L6 12H2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="panel-content">
            <h3 class="panel-title">Class Capacity</h3>
            <p class="panel-description">Current utilization across all classes</p>
            <div class="capacity-display">
              <div class="capacity-value">{{ averageFillRate }}%</div>
              <div class="capacity-bar">
                <div class="capacity-fill" :style="{ width: averageFillRate + '%' }"></div>
              </div>
              <div class="capacity-meta">
                <span>{{ totalEnrolled }} enrolled</span>
                <span>{{ totalOpenSpots }} open spots</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Panel: Revenue -->
        <div class="panel-card">
          <div class="panel-icon revenue">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 2V22M17 5H9.5C8.57174 5 7.6815 5.36875 7.02513 6.02513C6.36875 6.6815 6 7.57174 6 8.5C6 9.42826 6.36875 10.3185 7.02513 10.9749C7.6815 11.6313 8.57174 12 9.5 12H14.5C15.4283 12 16.3185 12.3687 16.9749 13.0251C17.6313 13.6815 18 14.5717 18 15.5C18 16.4283 17.6313 17.3185 16.9749 17.9749C16.3185 18.6313 15.4283 19 14.5 19H6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="panel-content">
            <h3 class="panel-title">Revenue</h3>
            <p class="panel-description">Total revenue from the past 10 weeks</p>
            <div class="revenue-display">
              <div class="revenue-value">${{ past10WeeksRevenue.toLocaleString() }}</div>
              <div class="recent-invoices">
                <div class="recent-invoices-header">Recently Paid</div>
                <div v-if="recentPaidInvoices.length === 0" class="empty-invoices">
                  <span>No recent payments</span>
                </div>
                <div v-else class="invoices-list">
                  <div 
                    v-for="invoice in recentPaidInvoices.slice(0, 5)" 
                    :key="invoice.id" 
                    class="invoice-item"
                  >
                    <div class="invoice-student">{{ getStudentName(invoice.studentId) }}</div>
                    <div class="invoice-amount">${{ (invoice.total / 100).toLocaleString() }}</div>
                    <div class="invoice-date">{{ formatInvoiceDate(invoice.paidAt || invoice.createdAt) }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { adminApi, type Tutor, type Class, type PendingEnrollment, type Invoice } from '@/api/admin'

const router = useRouter()

const props = withDefaults(defineProps<{
  students?: any[]
  pendingTutors?: Tutor[]
  pendingEnrollments?: PendingEnrollment[]
  allTutors?: any[]
  activeTutors?: any[]
  allClasses?: Class[]
  loading?: boolean
}>(), {
  students: () => [],
  pendingTutors: () => [],
  pendingEnrollments: () => [],
  allTutors: () => [],
  activeTutors: () => [],
  allClasses: () => [],
  loading: false
})

const emit = defineEmits<{
  'refresh-data': []
}>()

// State for processing approvals
const processingApprovals = ref<Set<string>>(new Set())
const invoices = ref<Invoice[]>([])

// Greeting based on time of day
const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
})

// Activity interface
interface Activity {
  id: string
  type: 'student' | 'enrollment' | 'tutor' | 'class'
  description: string
  timestamp: string
  route?: string
}

// Recent Activities - Aggregate from all sources
const recentActivities = computed<Activity[]>(() => {
  const activities: Activity[] = []

  // Student registrations (recent students)
  if (Array.isArray(props.students)) {
    props.students
      .filter((s: any) => s.createdAt)
      .slice(0, 5)
      .forEach((student: any) => {
        activities.push({
          id: `student-${student.id}`,
          type: 'student',
          description: `${student.name || 'A student'} registered`,
          timestamp: student.createdAt,
          route: `/admin/students/${student.id}`
        })
      })
  }

  // Enrollment requests
  if (Array.isArray(props.pendingEnrollments)) {
    props.pendingEnrollments.forEach((enrollment) => {
      activities.push({
        id: `enrollment-${enrollment.id}`,
        type: 'enrollment',
        description: `${enrollment.studentName} requested enrollment in ${enrollment.yearLevel} ${enrollment.subjectName}`,
        timestamp: enrollment.enrolledAt,
        route: '/admin/students'
      })
    })
  }

  // Tutor approvals (recently approved tutors)
  if (Array.isArray(props.allTutors)) {
    props.allTutors
      .filter((t: any) => t.tutorStatus === 'active' && t.createdAt)
      .slice(0, 5)
      .forEach((tutor: any) => {
        activities.push({
          id: `tutor-${tutor.id}`,
          type: 'tutor',
          description: `${tutor.name} was approved`,
          timestamp: tutor.createdAt,
          route: '/admin/tutors'
        })
      })
  }

  // Class updates (recently created classes)
  if (Array.isArray(allClassesList.value)) {
    allClassesList.value
      .filter((c: any) => c.createdAt)
      .slice(0, 5)
      .forEach((cls: any) => {
        const className = `${cls.yearLevel || ''} ${cls.subjectName || 'Class'}`.trim()
        activities.push({
          id: `class-${cls.id}`,
          type: 'class',
          description: `New class: ${className}`,
          timestamp: cls.createdAt,
          route: `/admin/classes/${cls.id}`
        })
      })
  }

  // Sort by timestamp (most recent first)
  return activities.sort((a, b) => {
    const timeA = new Date(a.timestamp).getTime()
    const timeB = new Date(b.timestamp).getTime()
    return timeB - timeA
  })
})

// Computed values
const totalPending = computed(() => props.pendingTutors.length + props.pendingEnrollments.length)

const todayFormatted = computed(() => {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
})

const todayDayOfWeek = computed(() => {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  return days[new Date().getDay()]
})

// Normalise classes: handle both raw array and API shape { classes: [...] }
const allClassesList = computed<Class[]>(() => {
  const raw: any = props.allClasses
  if (Array.isArray(raw)) return raw as Class[]
  if (raw && Array.isArray(raw.classes)) return raw.classes as Class[]
  return []
})

const todaysClasses = computed(() => {
  return allClassesList.value
    .filter(cls => cls.dayOfWeek === todayDayOfWeek.value)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
})

const totalEnrolled = computed(() => {
  return allClassesList.value.reduce((sum, cls) => {
    const enrolled = Number(cls.enrollmentCount ?? 0)
    return sum + (isNaN(enrolled) ? 0 : enrolled)
  }, 0)
})

const totalCapacity = computed(() => {
  return allClassesList.value.reduce((sum, cls) => {
    const capacity = Number((cls as any).maxCapacity ?? 0)
    return sum + (isNaN(capacity) ? 0 : capacity)
  }, 0)
})

const averageFillRate = computed(() => {
  if (totalCapacity.value === 0) return 0
  return Math.round((totalEnrolled.value / totalCapacity.value) * 100)
})

// Total number of remaining/open spots across all classes
const totalOpenSpots = computed(() => {
  const open = totalCapacity.value - totalEnrolled.value
  return open > 0 ? open : 0
})

// ✅ FIXED: Get current term classes
const currentTermClasses = computed(() => {
  const now = new Date()
  return allClassesList.value.filter(cls => {
    if (!cls.term) return false
    const termStart = new Date(cls.term.startDate)
    const termEnd = new Date(cls.term.endDate)
    return now >= termStart && now <= termEnd
  })
})

// ✅ FIXED: Get current term enrollments
const currentTermEnrollments = computed(() => {
  return currentTermClasses.value.reduce((sum, cls) => sum + (cls.enrollmentCount || 0), 0)
})

// ✅ Revenue from paid invoices in the past 10 weeks
const past10WeeksRevenue = computed(() => {
  const tenWeeksAgo = new Date()
  tenWeeksAgo.setDate(tenWeeksAgo.getDate() - 70) // 10 weeks = 70 days
  
  return invoices.value
    .filter(inv => {
      if (inv.status !== 'paid') return false
      const paidDate = inv.paidAt ? new Date(inv.paidAt) : new Date(inv.createdAt)
      return paidDate >= tenWeeksAgo
    })
    .reduce((sum, inv) => sum + (inv.total || 0), 0) / 100 // Convert from cents to dollars
})

// ✅ Recently paid invoices (last 5, sorted by paid date)
const recentPaidInvoices = computed(() => {
  return invoices.value
    .filter(inv => inv.status === 'paid')
    .sort((a, b) => {
      const dateA = a.paidAt ? new Date(a.paidAt).getTime() : new Date(a.createdAt).getTime()
      const dateB = b.paidAt ? new Date(b.paidAt).getTime() : new Date(b.createdAt).getTime()
      return dateB - dateA // Most recent first
    })
})

// ✅ FIXED: Current term period
const currentTermPeriod = computed(() => {
  if (currentTermClasses.value.length === 0) return 'No active term'
  
  const terms = currentTermClasses.value
    .map(cls => cls.term)
    .filter(term => term != null)
  
  if (terms.length === 0) return 'No active term'
  
  const allStartDates = terms.map(term => new Date(term.startDate))
  const allEndDates = terms.map(term => new Date(term.endDate))
  
  const earliestStart = new Date(Math.min(...allStartDates.map(d => d.getTime())))
  const latestEnd = new Date(Math.max(...allEndDates.map(d => d.getTime())))
  
  const startStr = earliestStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const endStr = latestEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  
  return `${startStr} - ${endStr}`
})

// Approval handlers
async function handleApproveTutor(tutorId: string) {
  processingApprovals.value.add(tutorId)
  try {
    await adminApi.approveTutor(tutorId)
    emit('refresh-data')
  } catch (error) {
    console.error('Failed to approve tutor:', error)
    alert('Failed to approve tutor. Please try again.')
  } finally {
    processingApprovals.value.delete(tutorId)
  }
}

async function handleRejectTutor(tutorId: string) {
  processingApprovals.value.add(tutorId)
  try {
    await adminApi.rejectTutor(tutorId)
    emit('refresh-data')
  } catch (error) {
    console.error('Failed to reject tutor:', error)
    alert('Failed to reject tutor. Please try again.')
  } finally {
    processingApprovals.value.delete(tutorId)
  }
}

async function handleApproveEnrollment(classId: string, enrollmentId: string) {
  processingApprovals.value.add(enrollmentId)
  try {
    await adminApi.approveEnrollment(classId, enrollmentId)
    emit('refresh-data')
  } catch (error) {
    console.error('Failed to approve enrollment:', error)
    alert('Failed to approve enrollment. Please try again.')
  } finally {
    processingApprovals.value.delete(enrollmentId)
  }
}

async function handleRejectEnrollment(classId: string, enrollmentId: string) {
  processingApprovals.value.add(enrollmentId)
  try {
    await adminApi.rejectEnrollment(classId, enrollmentId)
    emit('refresh-data')
  } catch (error) {
    console.error('Failed to reject enrollment:', error)
    alert('Failed to reject enrollment. Please try again.')
  } finally {
    processingApprovals.value.delete(enrollmentId)
  }
}

// Helpers
function formatDate(d: string) {
  const date = new Date(d)
  const diff = Math.floor((Date.now() - date.getTime()) / 86400000)
  if (diff === 0) return 'today'
  if (diff === 1) return 'yesterday'
  if (diff < 7) return `${diff}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function formatTime(t: string) {
  const [h, m] = t.split(':')
  const hour = parseInt(h)
  return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`
}

function goToClass(id: string) {
  router.push(`/admin/classes/${id}`)
}

// Fetch invoices on mount
onMounted(async () => {
  try {
    const data = await adminApi.getAllInvoices()
    invoices.value = Array.isArray(data) ? data : (data.invoices || [])
  } catch (error) {
    console.error('Failed to fetch invoices:', error)
  }
})

// Helper to get student name from studentId
function getStudentName(studentId: string): string {
  if (!Array.isArray(props.students)) return 'Unknown Student'
  const student = props.students.find((s: any) => s.id === studentId)
  return student?.name || 'Unknown Student'
}

// Helper to format invoice date
function formatInvoiceDate(dateString: string | null): string {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function formatActivityTime(timestamp: string): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays === 1) return 'yesterday'
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function handleActivityClick(activity: Activity) {
  if (activity.route) {
    router.push(activity.route)
  }
}
</script>

<style scoped>
.dashboard {
  max-width: 900px;
  margin: 0 auto;
  padding: 48px 96px 96px 96px;
}

/* Greeting - Notion Style */
.greeting {
  font-size: 40px;
  font-weight: 500;
  color: rgba(55, 53, 47, 0.9);
  margin: 0 auto 40px auto;
  padding-top: 6px;
  letter-spacing: -0.03em;
  line-height: 1.2;
  text-align: center;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

/* Sections - Notion Style */
.section {
  margin-bottom: 40px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.section-icon {
  width: 16px;
  height: 16px;
  color: rgba(55, 53, 47, 0.65);
  flex-shrink: 0;
}

.section-icon.alert {
  color: #83322E;
}

.section-title {
  font-size: 14px;
  font-weight: 400;
  color: rgba(55, 53, 47, 0.65);
  letter-spacing: -0.003em;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.section-date {
  font-size: 13px;
  color: rgba(55, 53, 47, 0.4);
  margin-left: auto;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.pending-badge {
  background: #83322E;
  color: white;
  font-size: 11px;
  font-weight: 400;
  padding: 2px 8px;
  border-radius: 10px;
  margin-left: 8px;
}

/* Cards Scroll Container - Notion Style */
.cards-scroll-container {
  position: relative;
  margin: 0;
  padding: 0;
}

.cards-row {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 8px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.cards-row::-webkit-scrollbar {
  display: none;
}

/* Page Cards (Recently Visited Style) - Notion Style */
.page-card {
  flex: 0 0 180px;
  background: white;
  border-radius: 3px;
  padding: 10px;
  cursor: pointer;
  transition: all 0.15s ease;
  border: 1px solid rgba(55, 53, 47, 0.16);
  box-shadow: rgba(15, 15, 15, 0.03) 0px 0px 0px 1px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
}

.page-card:hover {
  background: rgba(55, 53, 47, 0.03);
  border-color: rgba(55, 53, 47, 0.2);
  box-shadow: rgba(15, 15, 15, 0.08) 0px 0px 0px 1px, rgba(15, 15, 15, 0.08) 0px 2px 4px;
}

.page-card-icon {
  width: 40px;
  height: 40px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(55, 53, 47, 0.06);
  flex-shrink: 0;
  margin-bottom: 2px;
}

.page-card-icon svg {
  width: 20px;
  height: 20px;
  color: rgba(55, 53, 47, 0.65);
}

.page-card-content {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  flex: 1;
}

.page-card-title {
  font-size: 14px;
  font-weight: 400;
  color: rgba(55, 53, 47, 0.9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.page-card-date {
  font-size: 12px;
  color: rgba(55, 53, 47, 0.4);
  line-height: 1.3;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
  display: flex;
  align-items: center;
  gap: 4px;
}

/* Activity Cards - Notion Style */
.activity-card {
  flex: 0 0 200px;
  background: white;
  border-radius: 3px;
  padding: 10px;
  cursor: pointer;
  transition: all 0.15s ease;
  border: 1px solid rgba(55, 53, 47, 0.16);
  box-shadow: rgba(15, 15, 15, 0.03) 0px 0px 0px 1px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
}

.activity-card:hover {
  background: rgba(55, 53, 47, 0.03);
  border-color: rgba(55, 53, 47, 0.2);
  box-shadow: rgba(15, 15, 15, 0.08) 0px 0px 0px 1px, rgba(15, 15, 15, 0.08) 0px 2px 4px;
}

.activity-icon {
  width: 40px;
  height: 40px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-bottom: 2px;
}

.activity-icon svg {
  width: 20px;
  height: 20px;
}

.activity-icon.student {
  background: rgba(131, 50, 46, 0.1);
  color: rgba(131, 50, 46, 0.8);
}

.activity-icon.enrollment {
  background: rgba(131, 50, 46, 0.1);
  color: rgba(131, 50, 46, 0.8);
}

.activity-icon.tutor {
  background: rgba(131, 50, 46, 0.1);
  color: rgba(131, 50, 46, 0.8);
}

.activity-icon.class {
  background: rgba(131, 50, 46, 0.1);
  color: rgba(131, 50, 46, 0.8);
}

.activity-content {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  flex: 1;
}

.activity-description {
  font-size: 14px;
  font-weight: 400;
  color: rgba(55, 53, 47, 0.9);
  line-height: 1.3;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.activity-time {
  font-size: 12px;
  color: rgba(55, 53, 47, 0.4);
  line-height: 1.3;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.empty-activity {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 20px;
  color: rgba(55, 53, 47, 0.5);
  font-size: 14px;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.empty-activity svg {
  width: 24px;
  height: 24px;
  opacity: 0.4;
  margin-bottom: 4px;
}

.empty-activity span {
  color: rgba(55, 53, 47, 0.5);
}

/* Actionable Cards - Notion Style */
.actionable-card {
  flex: 0 0 280px;
  background: white;
  border-radius: 3px;
  padding: 12px;
  transition: all 0.15s ease;
  border: 1px solid rgba(55, 53, 47, 0.16);
  box-shadow: rgba(15, 15, 15, 0.03) 0px 0px 0px 1px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.actionable-card:hover {
  background: rgba(55, 53, 47, 0.03);
  border-color: rgba(55, 53, 47, 0.2);
  box-shadow: rgba(15, 15, 15, 0.08) 0px 0px 0px 1px, rgba(15, 15, 15, 0.08) 0px 2px 4px;
}

.actionable-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.action-buttons {
  display: flex;
  gap: 6px;
  margin-top: 2px;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 5px 10px;
  border: none;
  border-radius: 3px;
  font-size: 12px;
  font-weight: 400;
  cursor: pointer;
  transition: all 0.1s ease;
  position: relative;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.action-btn svg {
  width: 14px;
  height: 14px;
}

.approve-btn {
  background: rgba(131, 50, 46, 0.1);
  color: #83322E;
}

.approve-btn:hover:not(:disabled) {
  background: #83322E;
  color: white;
}

.reject-btn {
  background: rgba(131, 50, 46, 0.1);
  color: #83322E;
}

.reject-btn:hover:not(:disabled) {
  background: #6B2824;
  color: white;
}

.mini-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

.pending-avatar {
  width: 40px;
  height: 40px;
  border-radius: 3px;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 400;
  flex-shrink: 0;
}

.pending-avatar.tutor {
  background: linear-gradient(135deg, #83322E 0%, #6B2824 100%);
}

.pending-avatar.student {
  background: linear-gradient(135deg, #83322E 0%, #6B2824 100%);
}

.pending-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.pending-name {
  font-size: 14px;
  font-weight: 400;
  color: rgba(55, 53, 47, 0.9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.pending-type {
  font-size: 12px;
  color: rgba(55, 53, 47, 0.6);
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.pending-date {
  font-size: 11px;
  color: rgba(55, 53, 47, 0.5);
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

/* Schedule List - Notion Style */
.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 1px;
  background: rgba(55, 53, 47, 0.08);
  border-radius: 3px;
  overflow: hidden;
  border: 1px solid rgba(55, 53, 47, 0.16);
}

.schedule-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: white;
  cursor: pointer;
  transition: background 0.1s ease;
}

.schedule-item:hover {
  background: rgba(55, 53, 47, 0.03);
}

.schedule-time {
  font-size: 13px;
  font-weight: 300;
  color: rgba(55, 53, 47, 0.6);
  min-width: 70px;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.schedule-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.schedule-subject {
  font-size: 14px;
  font-weight: 400;
  color: rgba(55, 53, 47, 0.9);
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.schedule-tutor {
  font-size: 12px;
  color: rgba(55, 53, 47, 0.6);
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.schedule-badge {
  font-size: 12px;
  font-weight: 400;
  color: rgba(55, 53, 47, 0.6);
  background: rgba(55, 53, 47, 0.08);
  padding: 4px 8px;
  border-radius: 3px;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

/* Loading State - Notion Style */
.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 32px;
  color: rgba(55, 53, 47, 0.6);
  font-size: 14px;
  background: white;
  border-radius: 3px;
  border: 1px solid rgba(55, 53, 47, 0.16);
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(55, 53, 47, 0.16);
  border-top-color: rgba(55, 53, 47, 0.6);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Two Panel Layout - Notion Style */
.two-panel-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.panel-card {
  background: white;
  border-radius: 3px;
  padding: 16px;
  border: 1px solid rgba(55, 53, 47, 0.16);
  box-shadow: rgba(15, 15, 15, 0.03) 0px 0px 0px 1px;
  display: flex;
  gap: 12px;
  transition: all 0.15s ease;
}

.panel-card:hover {
  box-shadow: rgba(15, 15, 15, 0.08) 0px 0px 0px 1px, rgba(15, 15, 15, 0.08) 0px 2px 4px;
}

.panel-icon {
  width: 40px;
  height: 40px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.panel-icon svg {
  width: 20px;
  height: 20px;
}

.panel-icon.capacity {
  background: rgba(131, 50, 46, 0.1);
  color: #83322E;
}

.panel-icon.revenue {
  background: rgba(131, 50, 46, 0.1);
  color: #83322E;
}

.panel-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.panel-title {
  font-size: 15px;
  font-weight: 400;
  color: rgba(55, 53, 47, 0.9);
  margin: 0;
  line-height: 1.4;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.panel-description {
  font-size: 13px;
  font-weight: 300;
  color: rgba(55, 53, 47, 0.6);
  margin: 0;
  line-height: 1.5;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.capacity-display {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
}

.capacity-value {
  font-size: 32px;
  font-weight: 400;
  color: rgba(55, 53, 47, 0.9);
  letter-spacing: -0.02em;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.capacity-bar {
  width: 100%;
  height: 6px;
  background: rgba(55, 53, 47, 0.09);
  border-radius: 3px;
  overflow: hidden;
}

.capacity-fill {
  height: 100%;
  background: linear-gradient(90deg, #83322E 0%, #6B2824 100%);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.capacity-meta {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: rgba(55, 53, 47, 0.6);
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.revenue-display {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 8px;
}

.revenue-value {
  font-size: 32px;
  font-weight: 400;
  color: rgba(55, 53, 47, 0.9);
  letter-spacing: -0.02em;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.recent-invoices {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 4px;
}

.recent-invoices-header {
  font-size: 12px;
  font-weight: 400;
  color: rgba(55, 53, 47, 0.65);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.invoices-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.invoice-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 0;
  border-bottom: 1px solid rgba(55, 53, 47, 0.08);
}

.invoice-item:last-child {
  border-bottom: none;
}

.invoice-student {
  font-size: 14px;
  font-weight: 400;
  color: rgba(55, 53, 47, 0.9);
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.invoice-amount {
  font-size: 15px;
  font-weight: 400;
  color: rgba(55, 53, 47, 0.9);
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.invoice-date {
  font-size: 12px;
  color: rgba(55, 53, 47, 0.5);
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.empty-invoices {
  padding: 16px 0;
  text-align: center;
  color: rgba(55, 53, 47, 0.5);
  font-size: 13px;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

/* Empty States - Notion Style */
.empty-quick-actions,
.empty-schedule {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 20px;
  color: rgba(55, 53, 47, 0.5);
  font-size: 14px;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, sans-serif, "Segoe UI Emoji", "Segoe UI Symbol";
}

.empty-quick-actions svg,
.empty-schedule svg {
  width: 24px;
  height: 24px;
  opacity: 0.4;
  margin-bottom: 4px;
}

.empty-quick-actions span,
.empty-schedule span {
  color: rgba(55, 53, 47, 0.5);
}

/* Responsive - Notion Style */
@media (max-width: 768px) {
  .dashboard {
    padding: 0 24px;
  }

  .greeting {
    font-size: 32px;
    margin: 32px auto 40px auto;
  }

  .two-panel-layout {
    grid-template-columns: 1fr;
  }

  .page-card {
    flex: 0 0 180px;
  }

  .actionable-card {
    flex: 0 0 280px;
  }
}
</style>
