<template>
  <div class="class-details">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-icon" :class="getSubjectColorClass(selectedClass.subjectName)">
          <svg v-if="selectedClass.subjectName.toLowerCase().includes('physics')" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
            <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" fill="none"/>
            <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" fill="none" transform="rotate(60 12 12)"/>
            <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" fill="none" transform="rotate(120 12 12)"/>
          </svg>
          <svg v-else-if="selectedClass.subjectName.toLowerCase().includes('math')" viewBox="0 0 24 24" fill="none">
            <path d="M4 12h16M12 4v16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M7 7l10 10M17 7l-10 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
          </svg>
          <svg v-else-if="selectedClass.subjectName.toLowerCase().includes('chemistry')" viewBox="0 0 24 24" fill="none">
            <path d="M9 3h6v5l4 9a2 2 0 01-2 3H7a2 2 0 01-2-3l4-9V3z" stroke="currentColor" stroke-width="2" fill="none"/>
            <path d="M9 3h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <svg v-else-if="selectedClass.subjectName.toLowerCase().includes('biology')" viewBox="0 0 24 24" fill="none">
            <path d="M12 3c0 0-5 4-5 9s5 9 5 9" stroke="currentColor" stroke-width="2" fill="none"/>
            <path d="M12 3c0 0 5 4 5 9s-5 9-5 9" stroke="currentColor" stroke-width="2" fill="none"/>
            <path d="M8 9h8M8 12h8M8 15h8" stroke="currentColor" stroke-width="1.5" opacity="0.5"/>
          </svg>
          <svg v-else-if="selectedClass.subjectName.toLowerCase().includes('english')" viewBox="0 0 24 24" fill="none">
            <path d="M4 4h12a2 2 0 012 2v12a2 2 0 01-2 2H4V4z" stroke="currentColor" stroke-width="2" fill="none"/>
            <path d="M4 4c2 0 3 1 3 3v13" stroke="currentColor" stroke-width="2"/>
            <path d="M9 9h5M9 12h4M9 15h3" stroke="currentColor" stroke-width="1.5" opacity="0.5"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none">
            <path d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20" stroke="currentColor" stroke-width="2"/>
            <path d="M6.5 2H20V22H6.5C5.83696 22 5.20107 21.7366 4.73223 21.2678C4.26339 20.7989 4 20.163 4 19.5V4.5C4 3.83696 4.26339 3.20107 4.73223 2.73223C5.20107 2.26339 5.83696 2 6.5 2Z" stroke="currentColor" stroke-width="2"/>
          </svg>
        </div>
        <div class="header-text">
          <h1 class="page-title">{{ selectedClass.yearLevel }} {{ selectedClass.subjectName }}</h1>
          <p class="page-subtitle">{{ selectedClass.description || getDefaultDescription(selectedClass.subjectName) }}</p>
        </div>
      </div>
      <div class="header-meta">
        <div class="meta-item">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="2"/>
          </svg>
          <span>{{ selectedClass.tutorName }}</span>
        </div>
        <div class="meta-item">
          <svg viewBox="0 0 24 24" fill="none">
            <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/>
            <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <span>{{ formatScheduleBadge(selectedClass) }}</span>
        </div>
        <div class="meta-item">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" stroke="currentColor" stroke-width="2"/>
            <circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="2"/>
          </svg>
          <span>Bankstown</span>
        </div>
      </div>
    </div>

    <!-- Two Panel Layout -->
    <div class="two-panel-layout">
      <!-- Left Panel: Class Info -->
      <div class="panel-card">
        <div class="panel-icon info">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20" stroke="currentColor" stroke-width="2"/>
            <path d="M6.5 2H20V22H6.5C5.83696 22 5.20107 21.7366 4.73223 21.2678C4.26339 20.7989 4 20.163 4 19.5V4.5C4 3.83696 4.26339 3.20107 4.73223 2.73223C5.20107 2.26339 5.83696 2 6.5 2Z" stroke="currentColor" stroke-width="2"/>
          </svg>
        </div>
        <div class="panel-content">
          <h3 class="panel-title">About This Class</h3>
          <p class="panel-description">{{ selectedClass.description || getDefaultDescription(selectedClass.subjectName) }}</p>
        </div>
      </div>

      <!-- Right Panel: Tutor -->
      <div class="panel-card">
        <div class="panel-icon tutor">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M22 10V6C22 5.46957 21.7893 4.96086 21.4142 4.58579C21.0391 4.21071 20.5304 4 20 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V10" stroke="currentColor" stroke-width="2"/>
            <path d="M12 12L2 7V17C2 17.5304 2.21071 18.0391 2.58579 18.4142C2.96086 18.7893 3.46957 19 4 19H20C20.5304 19 21.0391 18.7893 21.4142 18.4142C21.7893 18.0391 22 17.5304 22 17V7L12 12Z" stroke="currentColor" stroke-width="2"/>
          </svg>
        </div>
        <div class="panel-content">
          <h3 class="panel-title">Your Tutor</h3>
          <div class="tutor-info">
            <div class="tutor-avatar">{{ selectedClass.tutorName.charAt(0) }}</div>
            <div class="tutor-details">
              <span class="tutor-name">{{ selectedClass.tutorName }}</span>
              <span class="tutor-subject">{{ selectedClass.subjectName }} Specialist</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Schedule Section -->
    <div class="section">
      <div class="section-header">
        <svg class="section-icon" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/>
          <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <span class="section-title">Schedule</span>
        <span class="section-date">{{ formattedCurrentDate }}</span>
        <div class="section-controls">
          <button class="nav-btn" @click="navigatePrevious">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M15 18l-6-6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <button class="nav-btn" @click="navigateNext">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <button class="today-btn" @click="goToToday">Today</button>
          <div class="view-selector" @click="toggleViewDropdown">
            <span>{{ currentViewLabel }}</span>
            <svg viewBox="0 0 24 24" fill="none" :class="{ 'rotated': showViewDropdown }">
              <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <div v-if="showViewDropdown" class="view-dropdown">
              <button
                v-for="view in viewOptions"
                :key="view.id"
                :class="{ active: currentView === view.id }"
                @click.stop="setView(view.id)"
              >
                {{ view.label }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Calendar Grid -->
      <div class="calendar-container">
        <div class="calendar-grid" :class="{ 'single-day': currentView === 'day' }">
          <!-- Time Column -->
          <div class="time-column">
            <div class="time-header"></div>
            <div v-for="hour in displayHours" :key="hour" class="time-slot">
              <span class="time-label">{{ formatHour(hour) }}</span>
            </div>
          </div>

          <!-- Day Columns -->
          <div
            v-for="day in visibleDays"
            :key="day.dateKey"
            class="day-column"
          >
            <div class="day-header" :class="{ 'is-today': day.isToday }">
              <span class="day-name">{{ currentView === 'day' ? day.name : day.shortName }}</span>
              <span class="day-date" :class="{ 'today-date': day.isToday }">{{ day.dateNum }}</span>
            </div>
            <div class="day-body">
              <div v-for="hour in displayHours" :key="hour" class="hour-cell"></div>
              <!-- Current time indicator -->
              <div v-if="day.isToday && currentTimePosition >= 0" class="current-time-line" :style="{ top: currentTimePosition + 'px' }">
                <div class="current-time-dot"></div>
              </div>
              <!-- Class Block -->
              <div
                v-if="getClassForDate(day.date)"
                class="class-block"
                :style="getClassBlockStyle(day.date)"
                :class="getSubjectColorClass(selectedClass.subjectName)"
              >
                <div class="class-block-content">
                  <span class="class-block-subject">{{ selectedClass.yearLevel }} {{ selectedClass.subjectName }}</span>
                  <span class="class-block-time">{{ formatTimeRange(selectedClass.startTime, selectedClass.durationMinutes) }}</span>
                  <span class="class-block-tutor">{{ selectedClass.tutorName }}</span>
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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { EnrolledClass } from '@/api/student'

const props = defineProps<{
  selectedClass: EnrolledClass
  enrolledClasses: EnrolledClass[]
}>()

// View state
type ViewType = 'day' | 'week'
const currentView = ref<ViewType>('week')
const showViewDropdown = ref(false)
const currentDate = ref(new Date())
const currentTime = ref(new Date())
let timeInterval: ReturnType<typeof setInterval> | null = null

const viewOptions = [
  { id: 'day' as ViewType, label: 'Day' },
  { id: 'week' as ViewType, label: 'Week' },
]

const currentViewLabel = computed(() => {
  const view = viewOptions.find(v => v.id === currentView.value)
  return view?.label || 'Week'
})

const displayHours = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const dayNamesShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

const visibleDays = computed(() => {
  const days: Array<{
    date: Date
    dateKey: string
    name: string
    shortName: string
    dateNum: number
    isToday: boolean
  }> = []

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  if (currentView.value === 'day') {
    const d = new Date(currentDate.value)
    d.setHours(0, 0, 0, 0)
    days.push({
      date: d,
      dateKey: d.toISOString(),
      name: dayNames[d.getDay()],
      shortName: dayNamesShort[d.getDay()],
      dateNum: d.getDate(),
      isToday: d.getTime() === today.getTime()
    })
  } else {
    const weekStart = getWeekStart(currentDate.value)
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart)
      d.setDate(weekStart.getDate() + i)
      days.push({
        date: d,
        dateKey: d.toISOString(),
        name: dayNames[d.getDay()],
        shortName: dayNamesShort[d.getDay()],
        dateNum: d.getDate(),
        isToday: d.getTime() === today.getTime()
      })
    }
  }

  return days
})

const currentTimePosition = computed(() => {
  const now = currentTime.value
  const hours = now.getHours()
  const minutes = now.getMinutes()
  const totalHours = hours + minutes / 60

  const firstHour = displayHours[0]
  const lastHour = displayHours[displayHours.length - 1]

  if (totalHours < firstHour || totalHours > lastHour + 1) {
    return -1
  }

  const hourHeight = 48
  return (totalHours - firstHour) * hourHeight
})

const formattedCurrentDate = computed(() => {
  if (currentView.value === 'day') {
    const d = currentDate.value
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
  } else {
    const weekStart = getWeekStart(currentDate.value)
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 6)

    const startMonth = weekStart.toLocaleString('default', { month: 'short' })
    const endMonth = weekEnd.toLocaleString('default', { month: 'short' })

    if (startMonth === endMonth) {
      return `${startMonth} ${weekStart.getDate()} - ${weekEnd.getDate()}, ${weekStart.getFullYear()}`
    } else {
      return `${startMonth} ${weekStart.getDate()} - ${endMonth} ${weekEnd.getDate()}, ${weekStart.getFullYear()}`
    }
  }
})

function navigatePrevious() {
  const d = new Date(currentDate.value)
  if (currentView.value === 'day') {
    d.setDate(d.getDate() - 1)
  } else {
    d.setDate(d.getDate() - 7)
  }
  currentDate.value = d
}

function navigateNext() {
  const d = new Date(currentDate.value)
  if (currentView.value === 'day') {
    d.setDate(d.getDate() + 1)
  } else {
    d.setDate(d.getDate() + 7)
  }
  currentDate.value = d
}

function goToToday() {
  currentDate.value = new Date()
}

function toggleViewDropdown() {
  showViewDropdown.value = !showViewDropdown.value
}

function setView(view: ViewType) {
  currentView.value = view
  showViewDropdown.value = false
}

function handleClickOutside(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (!target.closest('.view-selector')) {
    showViewDropdown.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  timeInterval = setInterval(() => {
    currentTime.value = new Date()
  }, 60000)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  if (timeInterval) {
    clearInterval(timeInterval)
  }
})

function formatHour(hour: number): string {
  if (hour === 12) return '12pm'
  if (hour > 12) return `${hour - 12}pm`
  return `${hour}am`
}

function formatScheduleBadge(cls: EnrolledClass): string {
  const dayMap: Record<string, string> = {
    monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday',
    thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday'
  }

  const [h, m] = cls.startTime.split(':').map(Number)
  const startDate = new Date()
  startDate.setHours(h, m, 0)
  const endDate = new Date(startDate.getTime() + cls.durationMinutes * 60000)

  const format = (date: Date) => {
    const hour = date.getHours()
    const ampm = hour >= 12 ? 'pm' : 'am'
    const h12 = hour % 12 || 12
    return `${h12}${ampm}`
  }

  return `${dayMap[cls.dayOfWeek.toLowerCase()] || cls.dayOfWeek}, ${format(startDate)} - ${format(endDate)}`
}

function formatTimeRange(startTime: string, duration: number): string {
  const [h, m] = startTime.split(':').map(Number)
  const startDate = new Date()
  startDate.setHours(h, m, 0)
  const endDate = new Date(startDate.getTime() + duration * 60000)

  const format = (date: Date) => {
    const hour = date.getHours()
    const min = date.getMinutes()
    const ampm = hour >= 12 ? 'pm' : 'am'
    const h12 = hour % 12 || 12
    return min === 0 ? `${h12}${ampm}` : `${h12}:${min.toString().padStart(2, '0')}${ampm}`
  }

  return `${format(startDate)} - ${format(endDate)}`
}

function getDefaultDescription(subjectName: string): string {
  const s = subjectName.toLowerCase()
  const descriptions: Record<string, string> = {
    'physics': 'Master advanced mechanics, waves, and modern physics concepts for HSC success.',
    'math': 'Develop problem-solving skills in calculus, probability, and mathematical reasoning.',
    'chemistry': 'Explore chemical reactions, molecular structures, and organic chemistry.',
    'biology': 'Understand genetics, ecosystems, and the fundamental principles of life.',
    'english': 'Enhance analytical writing and critical thinking for textual analysis.',
  }
  
  for (const [key, desc] of Object.entries(descriptions)) {
    if (s.includes(key)) return desc
  }
  
  return `Comprehensive tutoring program for ${subjectName}.`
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

function getClassForDate(date: Date): boolean {
  const dayOfWeek = dayNames[date.getDay()].toLowerCase()
  return props.selectedClass.dayOfWeek.toLowerCase() === dayOfWeek
}

function getClassBlockStyle(date: Date) {
  const dayOfWeek = dayNames[date.getDay()].toLowerCase()
  if (props.selectedClass.dayOfWeek.toLowerCase() !== dayOfWeek) return {}

  const [h, m] = props.selectedClass.startTime.split(':').map(Number)
  const startHour = h + m / 60
  const hourHeight = 48
  const firstHour = displayHours[0]
  const top = (startHour - firstHour) * hourHeight
  const height = (props.selectedClass.durationMinutes / 60) * hourHeight

  return {
    top: `${Math.max(0, top)}px`,
    height: `${Math.max(height, 48)}px`
  }
}
</script>

<style scoped>
.class-details {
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

.header-content {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 20px;
}

.header-icon {
  width: 48px;
  height: 48px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-icon svg {
  width: 28px;
  height: 28px;
}

.header-icon.color-purple {
  background: #e8deee;
  color: #9065b0;
}

.header-icon.color-blue {
  background: #d3e5ef;
  color: #2383e2;
}

.header-icon.color-orange {
  background: #feebc8;
  color: #c05621;
}

.header-icon.color-green {
  background: #c6f6d5;
  color: #276749;
}

.header-icon.color-yellow {
  background: #fefcbf;
  color: #975a16;
}

.header-icon.color-default {
  background: rgba(0, 0, 0, 0.04);
  color: rgba(0, 0, 0, 0.6);
}

.header-text {
  flex: 1;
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
  line-height: 1.5;
}

.header-meta {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: rgba(0, 0, 0, 0.5);
}

.meta-item svg {
  width: 16px;
  height: 16px;
  opacity: 0.6;
}

/* Two Panel Layout */
.two-panel-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 40px;
}

.panel-card {
  background: white;
  border-radius: 3px;
  padding: 20px;
  border: 1px solid rgba(0, 0, 0, 0.09);
  box-shadow: rgba(15, 15, 15, 0.03) 0px 0px 0px 1px, rgba(15, 15, 15, 0.03) 0px 2px 4px;
  display: flex;
  gap: 16px;
}

.panel-icon {
  width: 48px;
  height: 48px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.panel-icon svg {
  width: 24px;
  height: 24px;
}

.panel-icon.info {
  background: #e8deee;
  color: #9065b0;
}

.panel-icon.tutor {
  background: #d3e5ef;
  color: #2383e2;
}

.panel-content {
  flex: 1;
  min-width: 0;
}

.panel-title {
  font-size: 15px;
  font-weight: 600;
  color: #37352f;
  margin: 0 0 8px 0;
}

.panel-description {
  font-size: 13px;
  color: rgba(0, 0, 0, 0.5);
  margin: 0;
  line-height: 1.5;
}

.tutor-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.tutor-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2383e2 0%, #1a6bc2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
}

.tutor-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.tutor-name {
  font-size: 14px;
  font-weight: 500;
  color: #37352f;
}

.tutor-subject {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.5);
}

/* Section */
.section {
  margin-bottom: 40px;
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

.section-date {
  font-size: 13px;
  color: rgba(0, 0, 0, 0.4);
  margin-left: 8px;
}

.section-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.nav-btn {
  width: 28px;
  height: 28px;
  border: 1px solid rgba(0, 0, 0, 0.09);
  background: white;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: rgba(0, 0, 0, 0.5);
  transition: all 0.1s;
}

.nav-btn:hover {
  background: #fafafa;
  color: #37352f;
}

.nav-btn svg {
  width: 14px;
  height: 14px;
}

.today-btn {
  padding: 4px 10px;
  border: 1px solid rgba(0, 0, 0, 0.09);
  background: white;
  border-radius: 3px;
  font-size: 12px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.65);
  cursor: pointer;
  transition: all 0.1s;
}

.today-btn:hover {
  background: #fafafa;
  color: #37352f;
}

.view-selector {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border: 1px solid rgba(0, 0, 0, 0.09);
  background: white;
  border-radius: 3px;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.65);
  cursor: pointer;
  position: relative;
  transition: all 0.1s;
}

.view-selector:hover {
  background: #fafafa;
}

.view-selector svg {
  width: 12px;
  height: 12px;
  transition: transform 0.15s;
}

.view-selector svg.rotated {
  transform: rotate(180deg);
}

.view-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 4px;
  background: white;
  border-radius: 3px;
  box-shadow: rgba(15, 15, 15, 0.05) 0px 0px 0px 1px, rgba(15, 15, 15, 0.1) 0px 3px 6px, rgba(15, 15, 15, 0.2) 0px 9px 24px;
  overflow: hidden;
  z-index: 100;
  min-width: 100px;
}

.view-dropdown button {
  display: block;
  width: 100%;
  padding: 8px 12px;
  border: none;
  background: white;
  font-size: 13px;
  color: #37352f;
  text-align: left;
  cursor: pointer;
  transition: all 0.1s;
}

.view-dropdown button:hover {
  background: #fafafa;
}

.view-dropdown button.active {
  background: rgba(0, 0, 0, 0.04);
  font-weight: 500;
}

/* Calendar Container */
.calendar-container {
  background: white;
  border-radius: 3px;
  border: 1px solid rgba(0, 0, 0, 0.09);
  overflow: hidden;
}

.calendar-grid {
  display: flex;
  min-height: 500px;
}

.calendar-grid.single-day .day-column {
  min-width: 200px;
}

.time-column {
  width: 60px;
  flex-shrink: 0;
  border-right: 1px solid rgba(0, 0, 0, 0.06);
}

.time-header {
  height: 40px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.time-slot {
  height: 48px;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding: 0 8px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.03);
}

.time-label {
  font-size: 11px;
  color: rgba(0, 0, 0, 0.4);
  transform: translateY(-6px);
}

.day-column {
  flex: 1;
  min-width: 0;
  border-right: 1px solid rgba(0, 0, 0, 0.06);
}

.day-column:last-child {
  border-right: none;
}

.day-header {
  height: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  background: #fafafa;
}

.day-header.is-today {
  background: rgba(35, 131, 226, 0.04);
}

.day-name {
  font-size: 11px;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.5);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.day-date {
  font-size: 12px;
  font-weight: 400;
  color: rgba(0, 0, 0, 0.4);
}

.today-date {
  background: #2383e2;
  color: white;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 500;
}

.day-body {
  position: relative;
}

.hour-cell {
  height: 48px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.03);
}

/* Current Time Indicator */
.current-time-line {
  position: absolute;
  left: 0;
  right: 0;
  height: 2px;
  background: #eb5757;
  z-index: 10;
}

.current-time-dot {
  position: absolute;
  left: -4px;
  top: -4px;
  width: 10px;
  height: 10px;
  background: #eb5757;
  border-radius: 50%;
}

/* Class Block */
.class-block {
  position: absolute;
  left: 4px;
  right: 4px;
  border-radius: 3px;
  padding: 6px 8px;
  cursor: pointer;
  transition: all 0.1s;
  z-index: 5;
}

.class-block:hover {
  box-shadow: rgba(15, 15, 15, 0.1) 0px 0px 0px 1px, rgba(15, 15, 15, 0.1) 0px 2px 4px;
}

.class-block.color-purple {
  background: #e8deee;
  border-left: 3px solid #9065b0;
}

.class-block.color-blue {
  background: #d3e5ef;
  border-left: 3px solid #2383e2;
}

.class-block.color-orange {
  background: #feebc8;
  border-left: 3px solid #c05621;
}

.class-block.color-green {
  background: #c6f6d5;
  border-left: 3px solid #276749;
}

.class-block.color-yellow {
  background: #fefcbf;
  border-left: 3px solid #975a16;
}

.class-block.color-default {
  background: rgba(0, 0, 0, 0.04);
  border-left: 3px solid rgba(0, 0, 0, 0.4);
}

.class-block-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.class-block-subject {
  font-size: 12px;
  font-weight: 600;
  color: #37352f;
}

.class-block-time {
  font-size: 11px;
  color: rgba(0, 0, 0, 0.5);
}

.class-block-tutor {
  font-size: 11px;
  color: rgba(0, 0, 0, 0.5);
}

/* Responsive */
@media (max-width: 768px) {
  .page-header {
    padding: 32px 0 24px;
  }

  .page-title {
    font-size: 28px;
  }

  .two-panel-layout {
    grid-template-columns: 1fr;
  }

  .header-meta {
    flex-direction: column;
    gap: 8px;
  }

  .section-controls {
    flex-wrap: wrap;
  }
}
</style>
