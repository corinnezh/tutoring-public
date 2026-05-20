<template>
  <div class="browse-classes-page">
    <!-- Page Header -->
    <div class="page-header">
      <h1 class="page-title">Browse Classes</h1>
      <p class="page-subtitle">Find and enroll in available classes</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <span>Loading available classes...</span>
    </div>

    <!-- Content -->
    <template v-else>
      <!-- Subject Filter Section -->
      <div class="section">
        <div class="section-header">
          <svg class="section-icon" viewBox="0 0 24 24" fill="none">
            <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <span class="section-title">Filter by subject</span>
        </div>

        <div class="filter-tabs">
          <button
            class="filter-tab"
            :class="{ active: selectedSubject === 'all' }"
            @click="selectSubject('all')"
          >
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2"/>
              <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2"/>
              <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2"/>
              <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2"/>
            </svg>
            <span>All</span>
          </button>
          <button
            v-for="subject in availableSubjects"
            :key="subject.id"
            class="filter-tab"
            :class="{ active: selectedSubject === subject.id }"
            @click="selectSubject(subject.id)"
          >
            <div class="filter-icon" :class="getSubjectColorClass(subject.id)">
              {{ subject.name.charAt(0) }}
            </div>
            <span>{{ subject.name }}</span>
          </button>
        </div>
      </div>

      <!-- Available Courses Section -->
      <div class="section">
        <div class="section-header">
          <svg class="section-icon" viewBox="0 0 24 24" fill="none">
            <path d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20" stroke="currentColor" stroke-width="2"/>
            <path d="M6.5 2H20V22H6.5C5.83696 22 5.20107 21.7366 4.73223 21.2678C4.26339 20.7989 4 20.163 4 19.5V4.5C4 3.83696 4.26339 3.20107 4.73223 2.73223C5.20107 2.26339 5.83696 2 6.5 2Z" stroke="currentColor" stroke-width="2"/>
          </svg>
          <span class="section-title">Available courses</span>
          <span class="section-count">{{ filteredCourses.length }} courses</span>
        </div>

        <!-- Empty State -->
        <div v-if="filteredCourses.length === 0" class="empty-state">
          <div class="empty-icon">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20" stroke="currentColor" stroke-width="2"/>
              <path d="M6.5 2H20V22H6.5C5.83696 22 5.20107 21.7366 4.73223 21.2678C4.26339 20.7989 4 20.163 4 19.5V4.5C4 3.83696 4.26339 3.20107 4.73223 2.73223C5.20107 2.26339 5.83696 2 6.5 2Z" stroke="currentColor" stroke-width="2"/>
            </svg>
          </div>
          <h3>No courses available</h3>
          <p>There are no courses matching your filter. Try selecting a different subject.</p>
          <button class="reset-btn" @click="resetFilters">Reset Filters</button>
        </div>

        <!-- Courses List -->
        <div v-else class="classes-list">
          <div
            v-for="course in filteredCourses"
            :key="course.id"
            class="class-card"
            :class="{
              selected: selectedCourseId === course.id,
              full: isCourseFull(course)
            }"
            @click="selectCourse(course)"
          >
            <div class="class-icon" :class="getSubjectColorClass(course.subjectName)">
              <svg v-if="course.subjectName.toLowerCase() === 'physics'" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5"/>
                <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" transform="rotate(60 12 12)"/>
                <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" transform="rotate(120 12 12)"/>
              </svg>
              <svg v-else-if="course.subjectName.toLowerCase() === 'math'" viewBox="0 0 24 24" fill="none">
                <path d="M4 12h16M12 4v16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
              <svg v-else-if="course.subjectName.toLowerCase() === 'chemistry'" viewBox="0 0 24 24" fill="none">
                <path d="M9 3h6v5l4 9a2 2 0 01-2 3H7a2 2 0 01-2-3l4-9V3z" stroke="currentColor" stroke-width="2"/>
                <path d="M9 3h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
              <svg v-else-if="course.subjectName.toLowerCase() === 'biology'" viewBox="0 0 24 24" fill="none">
                <path d="M12 3c0 0-5 4-5 9s5 9 5 9" stroke="currentColor" stroke-width="2"/>
                <path d="M12 3c0 0 5 4 5 9s-5 9-5 9" stroke="currentColor" stroke-width="2"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none">
                <path d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20" stroke="currentColor" stroke-width="2"/>
                <path d="M6.5 2H20V22H6.5C5.83696 22 5.20107 21.7366 4.73223 21.2678C4.26339 20.7989 4 20.163 4 19.5V4.5C4 3.83696 4.26339 3.20107 4.73223 2.73223C5.20107 2.26339 5.83696 2 6.5 2Z" stroke="currentColor" stroke-width="2"/>
              </svg>
            </div>
            <div class="class-details">
              <span class="class-subject">{{ course.subjectName }}</span>
              <span class="class-schedule">{{ formatSchedule(course) }}</span>
              <span class="class-term" v-if="course.termName">{{ course.termName }}</span>
            </div>
            <div class="class-meta">
              <span v-if="!isCourseFull(course)" class="spots-badge">
                {{ course.maxCapacity - course.enrollmentCount }} spots
              </span>
              <span v-else class="full-badge">Full</span>
              <span v-if="course.enrollmentStatus === 'pending'" class="pending-badge">Pending</span>
              <span v-if="course.enrollmentStatus === 'active'" class="enrolled-badge">Enrolled</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Enrollment Action -->
      <div v-if="selectedClassId" class="action-bar">
        <div class="selected-info">
          <span class="selected-label">Selected:</span>
          <span class="selected-class">{{ selectedCourseName }}</span>
        </div>
        <button
          class="enroll-btn"
          :disabled="isSelectedClassFull || processing"
          @click="handleEnroll"
        >
          {{ processing ? 'Processing...' : isSelectedClassFull ? 'Class Full' : 'Request Enrollment' }}
        </button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { authApi } from '@/api/auth'
import { studentApi, type AvailableClass } from '@/api/student'

const router = useRouter()
const selectedClassId = ref<string | null>(null)
const selectedCourseId = ref<string | null>(null)
const selectedSubject = ref<string>('all')
const availableClasses = ref<AvailableClass[]>([])
const loading = ref(true)
const processing = ref(false)

const availableSubjects = computed(() => {
  const uniqueSubjects = [...new Set(availableClasses.value.map(c => c.subjectName.toLowerCase()))]
  return uniqueSubjects.map(subject => ({
    id: subject,
    name: subject.charAt(0).toUpperCase() + subject.slice(1)
  }))
})

// FIXED: Changed to filteredCourses to match template
const filteredCourses = computed(() => {
  let courses = availableClasses.value
  if (selectedSubject.value !== 'all') {
    courses = courses.filter(c => c.subjectName.toLowerCase() === selectedSubject.value.toLowerCase())
  }
  return courses
})

const selectedCourseName = computed(() => {
  const selected = availableClasses.value.find(c => c.id === selectedClassId.value)
  if (!selected) return ''
  return `${selected.subjectName} - ${formatDayOfWeek(selected.dayOfWeek)} ${selected.startTime}`
})

const isSelectedClassFull = computed(() => {
  if (!selectedClassId.value) return false
  const selectedCourse = availableClasses.value.find(c => c.id === selectedClassId.value)
  return selectedCourse ? isCourseFull(selectedCourse) : false
})

onMounted(async () => {
  await loadClasses()
})

async function loadClasses() {
  loading.value = true
  try {
    const data = await studentApi.getAvailableClasses()
    availableClasses.value = data || []
  } catch (error) {
    console.error('Error loading classes:', error)
    availableClasses.value = []
  } finally {
    loading.value = false
  }
}

function selectSubject(subjectId: string) {
  selectedSubject.value = subjectId
  selectedClassId.value = null
  selectedCourseId.value = null
}

// FIXED: Renamed to selectCourse to match template
function selectCourse(course: AvailableClass) {
  if (!isCourseFull(course)) {
    selectedClassId.value = course.id
    selectedCourseId.value = course.id
  }
}

// Keep this for backward compatibility if needed
function selectClass(classItem: AvailableClass) {
  selectCourse(classItem)
}

function resetFilters() {
  selectedSubject.value = 'all'
  selectedClassId.value = null
  selectedCourseId.value = null
}

// FIXED: Renamed to isCourseFull to match template
function isCourseFull(course: AvailableClass) {
  return course.enrollmentCount >= course.maxCapacity
}

// Keep this for backward compatibility
function isClassFull(classItem: AvailableClass) {
  return isCourseFull(classItem)
}

function getSubjectColorClass(subject: string): string {
  const s = subject.toLowerCase()
  if (s.includes('physics')) return 'color-purple'
  if (s.includes('math')) return 'color-blue'
  if (s.includes('chemistry')) return 'color-orange'
  if (s.includes('biology')) return 'color-green'
  if (s.includes('english')) return 'color-yellow'
  return 'color-default'
}

function getSubjectInitial(subject: string): string {
  return subject.charAt(0).toUpperCase()
}

function formatDayOfWeek(day: string): string {
  const days: Record<string, string> = {
    monday: 'Monday', 
    tuesday: 'Tuesday', 
    wednesday: 'Wednesday',
    thursday: 'Thursday', 
    friday: 'Friday', 
    saturday: 'Saturday', 
    sunday: 'Sunday'
  }
  return days[day.toLowerCase()] || day
}

function formatSchedule(course: AvailableClass): string {
  const [h, m] = course.startTime.split(':').map(Number)
  const hour = h % 12 || 12
  const ampm = h >= 12 ? 'pm' : 'am'
  return `${formatDayOfWeek(course.dayOfWeek)}, ${hour}:${m.toString().padStart(2, '0')}${ampm}`
}

async function handleEnroll() {
  if (!selectedClassId.value || isSelectedClassFull.value || processing.value) return

  const currentUser = authApi.getCurrentUser()
  if (currentUser) {
    processing.value = true
    try {
      await studentApi.requestEnrollment(selectedClassId.value)
      // Redirect to classes page with success message
      router.push({
        name: 'student-classes',
        query: { enrolled: 'true' }
      })
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || 'Failed to request enrollment'
      alert(errorMsg)
      console.error('Enrollment error:', error)
    } finally {
      processing.value = false
    }
  } else {
    // User not logged in - go to signup with selected course
    router.push({
      name: 'signup',
      query: { courseId: selectedClassId.value }
    })
  }
}

function handleLogout() {
  authApi.logout()
  router.push('/login')
}
</script>

<style scoped>
.browse-classes-page {
  max-width: 900px;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  width: 100%;
}

/* Page Header */
.page-header {
  padding: 48px 0 32px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  margin-bottom: 32px;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  color: #37352f;
  letter-spacing: -1.8px;
  margin: 0 0 8px 0;
  line-height: 1.2;
}

.page-subtitle {
  font-size: 15px;
  font-weight: 400;
  color: rgba(0, 0, 0, 0.5);
  margin: 0;
}

/* Section */
.section {
  margin-bottom: 32px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 16px;
}

.section-icon {
  width: 18px;
  height: 18px;
  color: rgba(0, 0, 0, 0.4);
}

.section-title {
  font-size: 14px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.65);
}

.section-count {
  font-size: 13px;
  color: rgba(0, 0, 0, 0.4);
  margin-left: auto;
}

/* Filter Tabs */
.filter-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: white;
  border: 1px solid rgba(0, 0, 0, 0.09);
  border-radius: 3px;
  cursor: pointer;
  font-size: 13px;
  color: rgba(0, 0, 0, 0.65);
  transition: all 0.1s;
}

.filter-tab:hover {
  background: #fafafa;
  border-color: rgba(0, 0, 0, 0.15);
}

.filter-tab.active {
  background: rgba(0, 0, 0, 0.04);
  border-color: rgba(0, 0, 0, 0.15);
  color: #37352f;
  font-weight: 500;
}

.filter-tab svg {
  width: 16px;
  height: 16px;
  color: rgba(0, 0, 0, 0.4);
}

.filter-icon {
  width: 20px;
  height: 20px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
}

.filter-icon.color-purple {
  background: #e8deee;
  color: #9065b0;
}

.filter-icon.color-blue {
  background: #d3e5ef;
  color: #2383e2;
}

.filter-icon.color-orange {
  background: #feebc8;
  color: #c05621;
}

.filter-icon.color-green {
  background: #c6f6d5;
  color: #276749;
}

.filter-icon.color-yellow {
  background: #fefcbf;
  color: #975a16;
}

.filter-icon.color-default {
  background: rgba(0, 0, 0, 0.04);
  color: rgba(0, 0, 0, 0.6);
}

/* Loading State */
.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 80px;
  color: rgba(0, 0, 0, 0.5);
  font-size: 14px;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(0, 0, 0, 0.1);
  border-top-color: rgba(0, 0, 0, 0.4);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 3px;
  border: 1px solid rgba(0, 0, 0, 0.09);
}

.empty-icon {
  width: 48px;
  height: 48px;
  margin: 0 auto 16px;
  color: rgba(0, 0, 0, 0.3);
}

.empty-icon svg {
  width: 100%;
  height: 100%;
}

.empty-state h3 {
  font-size: 16px;
  font-weight: 600;
  color: #37352f;
  margin: 0 0 8px 0;
}

.empty-state p {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.5);
  margin: 0 0 20px 0;
}

.reset-btn {
  padding: 8px 16px;
  background: rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0, 0, 0, 0.09);
  border-radius: 3px;
  font-size: 13px;
  font-weight: 500;
  color: #37352f;
  cursor: pointer;
  transition: all 0.1s;
}

.reset-btn:hover {
  background: rgba(0, 0, 0, 0.08);
}

/* Classes List */
.classes-list {
  display: flex;
  flex-direction: column;
  gap: 1px;
  background: rgba(0, 0, 0, 0.03);
  border-radius: 3px;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.class-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: white;
  cursor: pointer;
  transition: all 0.1s;
}

.class-card:hover:not(.full) {
  background: #fafafa;
}

.class-card.selected {
  background: rgba(35, 131, 226, 0.04);
  border-left: 3px solid #2383e2;
}

.class-card.full {
  opacity: 0.5;
  cursor: not-allowed;
}

.class-icon {
  width: 36px;
  height: 36px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.class-icon svg {
  width: 20px;
  height: 20px;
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

.class-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.class-subject {
  font-size: 14px;
  font-weight: 500;
  color: #37352f;
}

.class-schedule {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.5);
}

.class-meta {
  flex-shrink: 0;
}

.spots-badge {
  font-size: 12px;
  font-weight: 400;
  color: rgba(0, 0, 0, 0.5);
  background: rgba(0, 0, 0, 0.04);
  padding: 4px 8px;
  border-radius: 3px;
}

.full-badge {
  font-size: 12px;
  font-weight: 500;
  color: #eb5757;
  background: rgba(235, 87, 87, 0.1);
  padding: 4px 8px;
  border-radius: 3px;
}

/* Action Bar */
.action-bar {
  position: sticky;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: white;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  margin: 24px -48px 0;
  box-shadow: rgba(15, 15, 15, 0.05) 0px -4px 12px;
}

.selected-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.selected-label {
  font-size: 13px;
  color: rgba(0, 0, 0, 0.5);
}

.selected-class {
  font-size: 14px;
  font-weight: 500;
  color: #37352f;
}

.enroll-btn {
  padding: 8px 20px;
  background: #2383e2;
  color: white;
  border: none;
  border-radius: 3px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.1s;
}

.enroll-btn:hover:not(:disabled) {
  background: #1a6bc2;
}

.enroll-btn:disabled {
  background: rgba(0, 0, 0, 0.2);
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 768px) {
  .page-header {
    padding: 32px 0 24px;
  }

  .page-title {
    font-size: 28px;
  }

  .action-bar {
    flex-direction: column;
    gap: 12px;
    margin: 24px -16px 0;
    padding: 16px;
  }

  .enroll-btn {
    width: 100%;
  }
}
</style>
