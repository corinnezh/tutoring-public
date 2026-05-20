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
    <template v-else-if="classDetails">
      <!-- Class Card with Banner -->
      <div class="class-card">
        <div class="class-card-banner" :style="getBannerStyle()">
          <div class="banner-overlay"></div>
        </div>
        <div class="class-card-content">
          <div class="class-info">
            <h1 class="class-title">{{ getClassTitle() }}</h1>
            <p class="class-schedule">{{ formatScheduleDisplay() }}</p>
            <p class="class-term-dates" v-if="classDetails.class.term">
              {{ classDetails.class.term.name }}: 
              {{ formatDate(classDetails.class.term.startDate) }} - 
              {{ formatDate(classDetails.class.term.endDate) }}
            </p>
          </div>
          <div class="class-location">
            <svg class="location-icon" viewBox="0 0 12 12" fill="none">
              <path d="M6 6.5C6.82843 6.5 7.5 5.82843 7.5 5C7.5 4.17157 6.82843 3.5 6 3.5C5.17157 3.5 4.5 4.17157 4.5 5C4.5 5.82843 5.17157 6.5 6 6.5Z" stroke="currentColor" stroke-width="1"/>
              <path d="M6 11C8 9 10 7.20914 10 5C10 2.79086 8.20914 1 6 1C3.79086 1 2 2.79086 2 5C2 7.20914 4 9 6 11Z" stroke="currentColor" stroke-width="1"/>
            </svg>
            <span>{{ classDetails.class.meetingLink ? 'Online' : 'TBD' }}</span>
          </div>
          <div class="tutor-avatar">
            <div class="avatar-circle">
              {{ getTutorInitial() }}
            </div>
          </div>
        </div>
      </div>

      <!-- Trial Status Banner (if in trial) -->
      <div v-if="classDetails.enrollment && classDetails.enrollment.isTrialActive" class="trial-banner">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" stroke-width="2"/>
        </svg>
        <div class="trial-info">
          <span class="trial-title">Trial Period Active</span>
          <span class="trial-text">{{ classDetails.enrollment.trialLessonsRemaining }} trial lesson(s) remaining</span>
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
          <!-- Grid Body with Days -->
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
          <h3 class="card-title">Enrolled Students</h3>
          <p class="card-subtitle">1/{{ classDetails.class.maxCapacity }}</p>
          <div class="student-list">
            <div class="student-item" v-for="n in 3" :key="n">
              <div class="student-placeholder"></div>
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
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { studentApi, type ClassDetails } from '@/api/student'

const route = useRoute()
const classDetails = ref<ClassDetails | null>(null)  // ✅ CHANGED from courseDetails
const loading = ref(true)
const error = ref('')
const currentWeekOffset = ref(0)

// Watch for route param changes
watch(
  () => route.params.id,
  async (newId) => {
    if (newId) {
      await loadClassDetails()  // ✅ CHANGED from loadCourseDetails
    }
  }
)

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

const classId = computed(() => route.params.id as string)  // ✅ CHANGED from courseOfferingId

onMounted(async () => {
  await loadClassDetails()  // ✅ CHANGED from loadCourseDetails
})

const loadClassDetails = async () => {  // ✅ CHANGED from loadCourseDetails
  loading.value = true
  error.value = ''
  try {
    const data = await studentApi.getClassDetails(classId.value)  // ✅ CHANGED param name
    classDetails.value = data  // ✅ CHANGED from courseDetails
  } catch (err: any) {
    error.value = err.response?.data?.error || 'Failed to load class details'  // ✅ CHANGED message
  } finally {
    loading.value = false
  }
}

const upcomingSessions = computed(() => {
  if (!classDetails.value) return []  // ✅ CHANGED from courseDetails
  const now = new Date()
  return classDetails.value.sessions  // ✅ CHANGED from courseDetails
    .filter(s => new Date(s.scheduledAt) > now && s.status === 'scheduled')
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
})

const getClassTitle = () => {  // ✅ CHANGED from getCourseTitle
  if (!classDetails.value) return ''  // ✅ CHANGED from courseDetails
  const { subject, yearLevel } = classDetails.value.class  // ✅ CHANGED: get from class
  return `${yearLevel} ${subject.name}`  // ✅ CHANGED: combine yearLevel + subject name
}

const getTutorInitial = () => {
  if (!classDetails.value?.class.tutor?.user?.name) return 'T'  // ✅ CHANGED: offering → class
  return classDetails.value.class.tutor.user.name.charAt(0).toUpperCase()  // ✅ CHANGED: offering → class
}

// Default banner image
const defaultBannerImage = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80'

// Get banner style based on subject
const getBannerStyle = () => {
  if (!classDetails.value) return {}

  const subjectName = classDetails.value?.class?.subject?.name?.toLowerCase() || ''

  const subjectImages: Record<string, { image: string; gradient: string }> = {
    physics: {
      image: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=800&q=80',
      gradient: 'linear-gradient(135deg, rgba(74, 144, 217, 0.6) 0%, rgba(52, 103, 158, 0.7) 100%)',
    },
    chemistry: {
      image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&q=80',
      gradient: 'linear-gradient(135deg, rgba(80, 200, 120, 0.6) 0%, rgba(46, 139, 87, 0.7) 100%)',
    }
  }

  const defaultGradient = 'linear-gradient(135deg, rgba(131, 50, 46, 0.55) 0%, rgba(169, 68, 66, 0.7) 100%)'
  
  let matchedSubject = null
  for (const key in subjectImages) {
    if (subjectName.includes(key)) {
      matchedSubject = key
      break
    }
  }
  
  const subjectConfig = matchedSubject ? subjectImages[matchedSubject] : null
  const imageUrl = subjectConfig?.image || defaultBannerImage
  const gradient = subjectConfig?.gradient || defaultGradient

  return {
    backgroundImage: `${gradient}, url("${imageUrl}")`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  }
}

const formatScheduleDisplay = () => {
  if (!classDetails.value) return ''  // ✅ CHANGED from courseDetails
  const { dayOfWeek, startTime, durationMinutes } = classDetails.value.class  // ✅ CHANGED: offering → class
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
  return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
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

// Get the start date of the displayed week
const getWeekStartDate = computed(() => {
  const today = new Date()
  const dayOfWeek = today.getDay()
  const daysToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const monday = new Date(today)
  monday.setDate(today.getDate() + daysToMonday + (currentWeekOffset.value * 7))
  monday.setHours(0, 0, 0, 0)
  return monday
})

// Get the end date of the displayed week (Sunday)
const getWeekEndDate = computed(() => {
  const endDate = new Date(getWeekStartDate.value)
  endDate.setDate(endDate.getDate() + 6)
  return endDate
})

// Check if a day in the grid is today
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

// Format the week label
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

// Check if class is scheduled on a specific day in the current week view
const isClassOnDay = (dayId: string, dayIndex: number) => {
  if (!classDetails.value) return false  // ✅ CHANGED from courseDetails

  if (classDetails.value.class.dayOfWeek.toLowerCase() !== dayId) {  // ✅ CHANGED: offering → class
    return false
  }

  const displayDate = new Date(getWeekStartDate.value)
  displayDate.setDate(displayDate.getDate() + dayIndex)
  displayDate.setHours(0, 0, 0, 0)

  const hasSession = classDetails.value.sessions.some(session => {  // ✅ CHANGED from courseDetails
    const sessionDate = new Date(session.scheduledAt)
    sessionDate.setHours(0, 0, 0, 0)
    return sessionDate.getTime() === displayDate.getTime()
  })

  return hasSession
}

// Get class block position as percentage-based values
const getClassBlockPosition = () => {
  if (!classDetails.value) return { display: 'none' }  // ✅ CHANGED from courseDetails

  const [hours, minutes] = classDetails.value.class.startTime.split(':').map(Number)  // ✅ CHANGED: offering → class
  const startHour = hours + minutes / 60
  const durationHours = classDetails.value.class.durationMinutes / 60  // ✅ CHANGED: offering → class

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
</script>

<!-- styles stay exactly the same -->

<style scoped>

@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

/* Keep all existing styles, just add these for trial banner */

.trial-banner {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  border-radius: 15px;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(255, 215, 0, 0.2);
}

.trial-banner svg {
  width: 24px;
  height: 24px;
  color: #856404;
  flex-shrink: 0;
}

.trial-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.trial-title {
  font-size: 14px;
  font-weight: 700;
  color: #856404;
}

.trial-text {
  font-size: 12px;
  color: #856404;
}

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

.tutor-avatar {
  position: absolute;
  left: 24px;
  top: 16px;
}

.avatar-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #83322e 0%, #a94442 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  border: 2px solid white;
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

/* Time Labels Footer */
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

/* Info Cards */
.info-card {
  background: white;
  border-radius: 15px;
  padding: 24px;
  min-height: 260px;
}

.card-title {
  font-size: 13px;
  font-weight: 700;
  color: #727272;
  margin: 0 0 4px 0;
}

.card-subtitle {
  font-size: 9px;
  font-weight: 500;
  color: #000;
  margin: 0 0 16px 0;
}

/* Enrolled Card */
.student-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.student-item {
  height: 54px;
  background: rgba(217, 217, 217, 0.2);
  backdrop-filter: blur(10px);
  border-radius: 10px;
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
}

.session-time {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #333;
}

.session-duration {
  display: block;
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
  background: rgba(76, 175, 80, 0.15);
  color: #4caf50;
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
}
</style>
