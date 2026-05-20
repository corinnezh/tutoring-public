<template>
  <div class="schedule-page">
    <div class="page-header">
      <h1 class="page-title">Schedule</h1>
      <p class="page-subtitle">View and manage class schedules</p>
    </div>
    <!-- Calendar Content -->
    <div class="schedule-content">
    <!-- Left Sidebar -->
    <aside class="calendar-sidebar">
      <!-- Mini Calendar -->
      <div class="mini-calendar">
        <div class="mini-calendar-header">
          <button class="mini-nav-btn" @click="prevMonth">
            <svg viewBox="0 0 16 16" fill="none">
              <path d="M10 4L6 8L10 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
          <span class="mini-month">{{ miniCalendarMonth }}</span>
          <button class="mini-nav-btn" @click="nextMonth">
            <svg viewBox="0 0 16 16" fill="none">
              <path d="M6 4L10 8L6 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
        <div class="mini-calendar-grid">
          <div class="mini-weekdays">
            <span v-for="day in ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']" :key="day">{{ day }}</span>
          </div>
          <div class="mini-days">
            <button
              v-for="(day, index) in miniCalendarDays"
              :key="index"
              :class="['mini-day', {
                'other-month': day.isOtherMonth,
                'today': day.isToday,
                'selected': day.isSelected,
                'has-events': day.hasEvents
              }]"
              @click="selectDate(day)"
            >
              {{ day.number }}
            </button>
          </div>
        </div>
      </div>

    </aside>

    <!-- Main Calendar Area -->
    <div class="calendar-main">
      <!-- Header -->
      <header class="calendar-header">
        <div class="header-left">
          <h1 class="month-title">{{ currentMonthTitle }}</h1>
        </div>
        <div class="header-center">
          <div class="view-toggle">
            <button :class="['toggle-btn', { active: view === 'week' }]" @click="view = 'week'">Week</button>
            <button :class="['toggle-btn', { active: view === 'month' }]" @click="view = 'month'">Month</button>
          </div>
          <button class="today-btn" @click="goToToday">Today</button>
          <div class="nav-arrows">
            <button class="nav-btn" @click="previousPeriod">
              <svg viewBox="0 0 16 16" fill="none">
                <path d="M10 4L6 8L10 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>
            <button class="nav-btn" @click="nextPeriod">
              <svg viewBox="0 0 16 16" fill="none">
                <path d="M6 4L10 8L6 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
        </div>
      </header>

      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <span>Loading schedule...</span>
      </div>

      <!-- Week View -->
      <div v-else-if="view === 'week'" class="week-view">
        <!-- Week Header with Days -->
        <div class="week-header">
          <div class="timezone-col">
            <span class="timezone-label">EST</span>
          </div>
          <div v-for="day in weekDays" :key="day.date" class="day-header" :class="{ today: day.isToday }">
            <span class="day-name">{{ day.name }}</span>
            <span class="day-number" :class="{ today: day.isToday }">{{ day.number }}</span>
          </div>
        </div>

        <!-- Time Grid -->
        <div class="week-grid" ref="weekGridRef">
          <!-- Time Labels -->
          <div class="time-labels">
            <div v-for="hour in hours" :key="hour" class="time-label">
              <span>{{ hour }}</span>
            </div>
          </div>

          <!-- Day Columns -->
          <div class="day-columns">
            <div v-for="day in weekDays" :key="day.date" class="day-column">
              <div v-for="hour in hours" :key="hour" class="hour-cell"></div>
              <!-- Events -->
              <div
                v-for="event in getEventsForDay(day.date)"
                :key="event.id"
                class="calendar-event"
                :class="event.colorClass"
                :style="getEventStyle(event)"
              >
                <div class="event-content">
                  <span class="event-title">{{ event.title }}</span>
                  <span class="event-time">{{ event.startTime }} - {{ event.endTime }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Current Time Indicator -->
          <div v-if="showCurrentTime" class="current-time-line" :style="{ top: currentTimePosition }">
            <div class="time-dot"></div>
            <div class="time-line"></div>
          </div>
        </div>
      </div>

      <!-- Month View -->
      <div v-else class="month-view">
        <div class="month-header">
          <div v-for="day in ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']" :key="day" class="month-header-day">
            {{ day }}
          </div>
        </div>
        <div class="month-grid">
          <div
            v-for="(day, index) in monthDays"
            :key="index"
            :class="['month-day-cell', {
              'other-month': day.isOtherMonth,
              'today': day.isToday
            }]"
          >
            <div class="day-number">{{ day.number }}</div>
            <div class="day-events">
              <div
                v-for="event in day.events.slice(0, 3)"
                :key="event.id"
                :class="['month-event', event.colorClass]"
                :title="`${event.title} - ${event.startTime}`"
              >
                <span class="event-dot"></span>
                <span class="event-time">{{ event.startTime }}</span>
                <span class="event-title">{{ event.title }}</span>
              </div>
              <div v-if="day.events.length > 3" class="more-events">
                +{{ day.events.length - 3 }} more
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Sidebar -->
    <aside class="info-sidebar">
      <div class="upcoming-section">
        <h3>Upcoming</h3>
        <div v-if="upcomingEvents.length === 0" class="no-upcoming">
          <svg viewBox="0 0 24 24" fill="none">
            <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/>
            <path d="M16 2V6M8 2V6M3 10H21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <span>No upcoming classes</span>
        </div>
        <div v-else class="upcoming-list">
          <div v-for="event in upcomingEvents.slice(0, 5)" :key="event.id" class="upcoming-item">
            <div class="upcoming-color" :style="{ background: getEventColor(event.colorClass) }"></div>
            <div class="upcoming-info">
              <span class="upcoming-title">{{ event.title }}</span>
              <span class="upcoming-time">{{ formatUpcomingTime(event) }}</span>
            </div>
          </div>
        </div>
      </div>

    </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onActivated, watch, onUnmounted } from 'vue'
import { adminApi, type ClassSession, type Class } from '@/api/admin'

const view = ref<'week' | 'month'>('week')
const currentDate = ref(new Date())
const miniCalendarDate = ref(new Date())
const loading = ref(true)
const classes = ref<Class[]>([])
const allSessions = ref<ClassSession[]>([])

// Color mapping for subjects
const subjectColors: Record<string, string> = {
  'Mathematics': 'color-red',
  'Math': 'color-red',
  'Science': 'color-orange',
  'Physics': 'color-orange',
  'Chemistry': 'color-orange',
  'Biology': 'color-green',
  'English': 'color-yellow',
  'History': 'color-teal',
  'Geography': 'color-teal',
  'default': 'color-blue'
}

interface CalendarEvent {
  id: string
  title: string
  date: string
  startTime: string
  endTime: string
  startHour: number
  startMinute: number
  durationMinutes: number
  type: 'class'
  status: 'scheduled' | 'completed' | 'cancelled'
  classId: string 
  colorClass: string
}

const hours = [
  '7 AM', '8 AM', '9 AM', '10 AM', '11 AM', '12 PM',
  '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM', '8 PM', '9 PM'
]

// Current time indicator
const currentTimePosition = ref('0px')
const showCurrentTime = computed(() => {
  const now = new Date()
  const todayStr = now.toISOString().split('T')[0]
  return weekDays.value.some(d => d.date === todayStr)
})

function updateCurrentTime() {
  const now = new Date()
  const hour = now.getHours()
  const minutes = now.getMinutes()
  // Calculate position: 7 AM = 0, each hour = 60px
  const position = ((hour - 7) * 60) + minutes
  currentTimePosition.value = `${position}px`
}

let timeInterval: number | null = null

onMounted(() => {
  loadScheduleData()
  updateCurrentTime()
  timeInterval = window.setInterval(updateCurrentTime, 60000)
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
})

const weekDays = computed(() => {
  const days = []
  const startOfWeek = new Date(currentDate.value)
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay())

  for (let i = 0; i < 7; i++) {
    const date = new Date(startOfWeek)
    date.setDate(date.getDate() + i)
    const today = new Date()
    days.push({
      name: date.toLocaleDateString('en-US', { weekday: 'short' }),
      number: date.getDate(),
      date: date.toISOString().split('T')[0],
      isToday: date.toDateString() === today.toDateString()
    })
  }
  return days
})

const miniCalendarMonth = computed(() => {
  return miniCalendarDate.value.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
})

const miniCalendarDays = computed(() => {
  const year = miniCalendarDate.value.getFullYear()
  const month = miniCalendarDate.value.getMonth()
  const today = new Date()
  const selectedDate = currentDate.value

  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startDay = firstDay.getDay()
  const prevMonthLastDay = new Date(year, month, 0).getDate()

  const days = []

  // Previous month
  for (let i = startDay - 1; i >= 0; i--) {
    const date = new Date(year, month - 1, prevMonthLastDay - i)
    days.push({
      number: date.getDate(),
      date: date.toISOString().split('T')[0],
      isOtherMonth: true,
      isToday: false,
      isSelected: false,
      hasEvents: hasEventsOnDate(date.toISOString().split('T')[0])
    })
  }

  // Current month
  for (let i = 1; i <= lastDay.getDate(); i++) {
    const date = new Date(year, month, i)
    const dateStr = date.toISOString().split('T')[0]
    days.push({
      number: i,
      date: dateStr,
      isOtherMonth: false,
      isToday: date.toDateString() === today.toDateString(),
      isSelected: date.toDateString() === selectedDate.toDateString(),
      hasEvents: hasEventsOnDate(dateStr)
    })
  }

  // Next month (fill to 42 cells)
  const remaining = 42 - days.length
  for (let i = 1; i <= remaining; i++) {
    const date = new Date(year, month + 1, i)
    days.push({
      number: i,
      date: date.toISOString().split('T')[0],
      isOtherMonth: true,
      isToday: false,
      isSelected: false,
      hasEvents: hasEventsOnDate(date.toISOString().split('T')[0])
    })
  }

  return days
})

const monthDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const today = new Date()

  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startDay = firstDay.getDay()
  const endDay = 6 - lastDay.getDay()

  const days = []

  // Previous month days
  const prevMonthLastDay = new Date(year, month, 0).getDate()
  for (let i = startDay - 1; i >= 0; i--) {
    const date = new Date(year, month - 1, prevMonthLastDay - i)
    days.push({
      number: date.getDate(),
      date: date.toISOString().split('T')[0],
      isOtherMonth: true,
      isToday: false,
      events: getEventsForDate(date.toISOString().split('T')[0])
    })
  }

  // Current month days
  for (let i = 1; i <= lastDay.getDate(); i++) {
    const date = new Date(year, month, i)
    const dateStr = date.toISOString().split('T')[0]
    days.push({
      number: i,
      date: dateStr,
      isOtherMonth: false,
      isToday: date.toDateString() === today.toDateString(),
      events: getEventsForDate(dateStr)
    })
  }

  // Next month days
  for (let i = 1; i <= endDay; i++) {
    const date = new Date(year, month + 1, i)
    days.push({
      number: i,
      date: date.toISOString().split('T')[0],
      isOtherMonth: true,
      isToday: false,
      events: getEventsForDate(date.toISOString().split('T')[0])
    })
  }

  return days
})

const currentMonthTitle = computed(() => {
  return currentDate.value.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
})

const currentPeriodLabel = computed(() => {
  if (view.value === 'week') {
    const start = weekDays.value[0]
    const end = weekDays.value[6]
    return `${start.name} ${start.number} - ${end.name} ${end.number}`
  }
  return currentDate.value.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
})

// Transform sessions into calendar events
const events = computed<CalendarEvent[]>(() => {
  return allSessions.value.map(session => {
    // ✅ FIX: Find class by session.classId, not session.id
    const classItem = classes.value.find(c => c.id === session.classId)
    const scheduledDate = new Date(session.scheduledAt)
    const endDate = new Date(scheduledDate.getTime() + session.durationMinutes * 60000)
    
    // Get subject name and year level
    const subjectName = classItem?.subject?.name || classItem?.subjectName || 'Class'
    const yearLevel = classItem?.yearLevel || ''
    const displayTitle = yearLevel ? `${yearLevel} ${subjectName}` : subjectName

    return {
      id: session.id,
      title: displayTitle,
      date: scheduledDate.toISOString().split('T')[0],
      startTime: formatTime(scheduledDate),
      endTime: formatTime(endDate),
      startHour: scheduledDate.getHours(),
      startMinute: scheduledDate.getMinutes(),
      durationMinutes: session.durationMinutes,
      type: 'class' as const,
      status: session.status,
      classId: session.classId,  // ✅ Use session.classId
      colorClass: subjectColors[subjectName] || subjectColors['default']
    }
  })
})

const upcomingEvents = computed(() => {
  const now = new Date()
  return events.value
    .filter(e => {
      const eventDate = new Date(`${e.date} ${e.startTime}`)
      return eventDate >= now
    })
    .sort((a, b) => {
      const dateA = new Date(`${a.date} ${a.startTime}`)
      const dateB = new Date(`${b.date} ${b.startTime}`)
      return dateA.getTime() - dateB.getTime()
    })
})

function formatTime(date: Date): string {
  const hours = date.getHours()
  const minutes = date.getMinutes()
  const ampm = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 || 12
  const displayMinutes = minutes.toString().padStart(2, '0')
  return `${displayHours}:${displayMinutes} ${ampm}`
}

function formatUpcomingTime(event: CalendarEvent): string {
  const eventDate = new Date(event.date)
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  if (eventDate.toDateString() === today.toDateString()) {
    return `Today, ${event.startTime}`
  } else if (eventDate.toDateString() === tomorrow.toDateString()) {
    return `Tomorrow, ${event.startTime}`
  } else {
    return `${eventDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}, ${event.startTime}`
  }
}

function hasEventsOnDate(date: string): boolean {
  return events.value.some(e => e.date === date)
}

function getEventsForDay(date: string) {
  return events.value.filter(e => e.date === date)
}

function getEventsForDate(date: string) {
  return events.value
    .filter(e => e.date === date)
    .sort((a, b) => {
      const timeA = new Date(`2000-01-01 ${a.startTime}`).getTime()
      const timeB = new Date(`2000-01-01 ${b.startTime}`).getTime()
      return timeA - timeB
    })
}

function getEventStyle(event: CalendarEvent) {
  // Calculate top position based on start time (7 AM = 0)
  const topOffset = ((event.startHour - 7) * 60) + event.startMinute
  // Calculate height based on duration
  const height = event.durationMinutes

  return {
    top: `${topOffset}px`,
    height: `${height}px`,
    minHeight: '24px'
  }
}

function getEventColor(colorClass: string): string {
  const colors: Record<string, string> = {
    'color-red': '#83322E',
    'color-orange': '#f2994a',
    'color-yellow': '#f2c94c',
    'color-green': '#219653',
    'color-teal': '#2f80ed',
    'color-blue': '#2f80ed',
    'color-purple': '#9b51e0'
  }
  return colors[colorClass] || '#2f80ed'
}

function selectDate(day: { date: string }) {
  currentDate.value = new Date(day.date)
}

function prevMonth() {
  const newDate = new Date(miniCalendarDate.value)
  newDate.setMonth(newDate.getMonth() - 1)
  miniCalendarDate.value = newDate
}

function nextMonth() {
  const newDate = new Date(miniCalendarDate.value)
  newDate.setMonth(newDate.getMonth() + 1)
  miniCalendarDate.value = newDate
}

async function loadScheduleData() {
  loading.value = true
  try {
    const offeringsData = await adminApi.getAllClasses()
    classes.value = offeringsData.classes || offeringsData || []  // ✅ Handle both response structures

    const sessionsPromises = classes.value.map((co: Class) =>
      adminApi.getClass(co.id)
    )
    const offeringDetails = await Promise.all(sessionsPromises)
    
    // ✅ FIX: Access sessions from the correct property
    allSessions.value = offeringDetails.flatMap((detail: any) => {
      // Handle both possible response structures
      if (detail.sessions) {
        return detail.sessions
      } else if (detail.classGroup && detail.classGroup.sessions) {
        return detail.classGroup.sessions
      }
      return []
    })

  } catch (error) {
    console.error('Failed to load schedule data:', error)
  } finally {
    loading.value = false
  }
}

onActivated(() => {
  loadScheduleData()
})

watch(currentDate, () => {
  loadScheduleData()
})

function previousPeriod() {
  const newDate = new Date(currentDate.value)
  if (view.value === 'week') {
    newDate.setDate(newDate.getDate() - 7)
  } else {
    newDate.setMonth(newDate.getMonth() - 1)
  }
  currentDate.value = newDate
}

function nextPeriod() {
  const newDate = new Date(currentDate.value)
  if (view.value === 'week') {
    newDate.setDate(newDate.getDate() + 7)
  } else {
    newDate.setMonth(newDate.getMonth() + 1)
  }
  currentDate.value = newDate
}

function goToToday() {
  currentDate.value = new Date()
  miniCalendarDate.value = new Date()
}
</script>

<style scoped>
.schedule-page {
  padding: 24px 32px;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  font-size: 36px;
  color: #000;
  letter-spacing: -1.8px;
  margin: 0 0 8px 0;
  line-height: 1.5;
}

.page-subtitle {
  font-family: 'Inter', sans-serif;
  font-weight: 400;
  font-size: 16px;
  color: rgba(0, 0, 0, 0.65);
  margin: 0;
}

.schedule-content {
  display: flex;
  height: calc(100vh - 200px);
  background: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  margin: 0 -48px;
}

/* Left Sidebar */
.calendar-sidebar {
  width: 220px;
  min-width: 220px;
  border-right: 1px solid #e8e8e8;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  overflow-y: auto;
}

/* Mini Calendar */
.mini-calendar {
  background: #ffffff;
}

.mini-calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.mini-month {
  font-size: 13px;
  font-weight: 600;
  color: #1f1f1f;
}

.mini-nav-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #91918e;
}

.mini-nav-btn:hover {
  background: #f0f0f0;
  color: #1f1f1f;
}

.mini-nav-btn svg {
  width: 12px;
  height: 12px;
}

.mini-calendar-grid {
  display: flex;
  flex-direction: column;
}

.mini-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  margin-bottom: 4px;
}

.mini-weekdays span {
  font-size: 10px;
  color: #91918e;
  text-align: center;
  padding: 4px 0;
  font-weight: 500;
}

.mini-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
}

.mini-day {
  width: 26px;
  height: 26px;
  border: none;
  background: transparent;
  border-radius: 50%;
  font-size: 11px;
  color: #1f1f1f;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.mini-day:hover {
  background: #f0f0f0;
}

.mini-day.other-month {
  color: #c4c4c4;
}

.mini-day.today {
  background: #83322E;
  color: white;
  font-weight: 600;
}

.mini-day.selected {
  background: #1f1f1f;
  color: white;
}

.mini-day.has-events::after {
  content: '';
  position: absolute;
  bottom: 2px;
  width: 4px;
  height: 4px;
  background: #83322E;
  border-radius: 50%;
}

.mini-day.today.has-events::after,
.mini-day.selected.has-events::after {
  background: white;
}

/* Main Calendar Area */
.calendar-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Header */
.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  border-bottom: 1px solid #e8e8e8;
  flex-shrink: 0;
}

.header-left {
  flex: 1;
}

.month-title {
  font-size: 20px;
  font-weight: 600;
  color: #1f1f1f;
  margin: 0;
}

.header-center {
  display: flex;
  align-items: center;
  gap: 8px;
}

.view-toggle {
  display: flex;
  background: #f7f6f3;
  border-radius: 6px;
  padding: 2px;
}

.toggle-btn {
  padding: 6px 12px;
  border: none;
  background: transparent;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
  color: #91918e;
  cursor: pointer;
  transition: all 0.15s;
}

.toggle-btn.active {
  background: #ffffff;
  color: #1f1f1f;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.today-btn {
  padding: 6px 12px;
  border: 1px solid #e0e0e0;
  background: #ffffff;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #1f1f1f;
  cursor: pointer;
}

.today-btn:hover {
  background: #f7f6f3;
}

.nav-arrows {
  display: flex;
  gap: 4px;
}

.nav-btn {
  width: 28px;
  height: 28px;
  border: 1px solid #e0e0e0;
  background: #ffffff;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #91918e;
}

.nav-btn:hover {
  background: #f7f6f3;
  color: #1f1f1f;
}

.nav-btn svg {
  width: 14px;
  height: 14px;
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  gap: 16px;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #e8e8e8;
  border-top-color: #83322E;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state span {
  color: #91918e;
  font-size: 13px;
}

/* Week View */
.week-view {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.week-header {
  display: flex;
  border-bottom: 1px solid #e8e8e8;
  flex-shrink: 0;
  padding-right: 8px; /* Account for scrollbar width in week-grid */
}

.timezone-col {
  width: 60px;
  min-width: 60px;
  max-width: 60px;
  padding: 8px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  flex-shrink: 0;
}

.timezone-label {
  font-size: 10px;
  color: #91918e;
  font-weight: 500;
}

.day-header {
  flex: 1;
  min-width: 0;
  padding: 8px;
  text-align: center;
}

.day-header.today {
  background: #fef9f8;
}

.day-name {
  display: block;
  font-size: 11px;
  color: #91918e;
  text-transform: uppercase;
  font-weight: 500;
  letter-spacing: 0.5px;
}

.day-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  font-size: 14px;
  font-weight: 500;
  margin-top: 4px;
  color: #1f1f1f;
}

.day-number.today {
  background: #83322E;
  color: white;
  border-radius: 50%;
}

.week-grid {
  flex: 1;
  display: flex;
  overflow-y: auto;
  position: relative;
}

.time-labels {
  width: 60px;
  min-width: 60px;
  max-width: 60px;
  flex-shrink: 0;
}

.time-label {
  height: 60px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 0;
  transform: translateY(-6px);
}

.time-label span {
  font-size: 10px;
  color: #91918e;
  font-weight: 500;
}

.day-columns {
  flex: 1;
  display: flex;
  min-width: 0;
}

.day-column {
  flex: 1;
  min-width: 0;
  position: relative;
}

.hour-cell {
  height: 60px;
  border-bottom: 1px solid #f0f0f0;
}

.hour-cell:nth-child(odd) {
  border-bottom-style: dashed;
  border-bottom-color: #f5f5f5;
}

/* Calendar Events */
.calendar-event {
  position: absolute;
  left: 2px;
  right: 2px;
  border-radius: 4px;
  padding: 4px 8px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.1s, box-shadow 0.1s;
  z-index: 1;
}

.calendar-event:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 2;
}

.event-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.calendar-event .event-title {
  font-size: 12px;
  font-weight: 600;
  color: inherit;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.calendar-event .event-time {
  font-size: 10px;
  opacity: 0.8;
}

/* Event Colors - Notion Style */
.calendar-event.color-red {
  background: #fbe4e4;
  border-left: 3px solid #83322E;
  color: #c4554d;
}

.calendar-event.color-orange {
  background: #faebdd;
  border-left: 3px solid #f2994a;
  color: #cc772f;
}

.calendar-event.color-yellow {
  background: #fbf3db;
  border-left: 3px solid #f2c94c;
  color: #998200;
}

.calendar-event.color-green {
  background: #ddedea;
  border-left: 3px solid #219653;
  color: #1e6f50;
}

.calendar-event.color-teal {
  background: #ddebf1;
  border-left: 3px solid #2f80ed;
  color: #2a6cb5;
}

.calendar-event.color-blue {
  background: #ddebf1;
  border-left: 3px solid #2f80ed;
  color: #2a6cb5;
}

.calendar-event.color-purple {
  background: #eae4f2;
  border-left: 3px solid #9b51e0;
  color: #7c3aad;
}

/* Current Time Line */
.current-time-line {
  position: absolute;
  left: 60px;
  right: 0;
  display: flex;
  align-items: center;
  z-index: 10;
  pointer-events: none;
}

.time-dot {
  width: 10px;
  height: 10px;
  background: #83322E;
  border-radius: 50%;
  margin-left: -5px;
}

.time-line {
  flex: 1;
  height: 2px;
  background: #83322E;
}

/* Month View */
.month-view {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.month-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  border-bottom: 1px solid #e8e8e8;
  flex-shrink: 0;
}

.month-header-day {
  padding: 12px 8px;
  text-align: center;
  font-size: 11px;
  font-weight: 600;
  color: #91918e;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.month-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  flex: 1;
  overflow-y: auto;
}

.month-day-cell {
  min-height: 100px;
  border-right: 1px solid #e8e8e8;
  border-bottom: 1px solid #e8e8e8;
  padding: 4px;
  background: white;
  display: flex;
  flex-direction: column;
}

.month-day-cell.other-month {
  background: #fafafa;
}

.month-day-cell.other-month .day-number {
  color: #c4c4c4;
}

.month-day-cell.today {
  background: #fef9f8;
}

.month-day-cell .day-number {
  font-size: 13px;
  font-weight: 500;
  color: #1f1f1f;
  padding: 4px;
  text-align: right;
}

.month-day-cell.today .day-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: #83322E;
  color: white;
  border-radius: 50%;
  margin-left: auto;
}

.day-events {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  overflow: hidden;
}

.month-event {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 11px;
  cursor: pointer;
  transition: transform 0.1s;
  white-space: nowrap;
  overflow: hidden;
}

.month-event:hover {
  transform: translateX(2px);
}

.month-event .event-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.month-event.color-red { background: #fbe4e4; color: #c4554d; }
.month-event.color-red .event-dot { background: #83322E; }

.month-event.color-orange { background: #faebdd; color: #cc772f; }
.month-event.color-orange .event-dot { background: #f2994a; }

.month-event.color-yellow { background: #fbf3db; color: #998200; }
.month-event.color-yellow .event-dot { background: #f2c94c; }

.month-event.color-green { background: #ddedea; color: #1e6f50; }
.month-event.color-green .event-dot { background: #219653; }

.month-event.color-blue { background: #ddebf1; color: #2a6cb5; }
.month-event.color-blue .event-dot { background: #2f80ed; }

.month-event.color-purple { background: #eae4f2; color: #7c3aad; }
.month-event.color-purple .event-dot { background: #9b51e0; }

.month-event .event-time {
  font-weight: 600;
  flex-shrink: 0;
}

.month-event .event-title {
  overflow: hidden;
  text-overflow: ellipsis;
}

.more-events {
  padding: 2px 6px;
  font-size: 11px;
  color: #91918e;
  font-weight: 500;
  cursor: pointer;
}

.more-events:hover {
  color: #1f1f1f;
}

/* Right Sidebar */
.info-sidebar {
  width: 240px;
  min-width: 240px;
  border-left: 1px solid #e8e8e8;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  overflow-y: auto;
}

.upcoming-section h3,
.quick-actions h3 {
  font-size: 11px;
  font-weight: 600;
  color: #91918e;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0 0 12px 0;
}

.no-upcoming {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 24px 16px;
  color: #91918e;
  font-size: 13px;
}

.no-upcoming svg {
  width: 32px;
  height: 32px;
  opacity: 0.5;
}

.upcoming-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.upcoming-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.15s;
}

.upcoming-item:hover {
  background: #f7f6f3;
}

.upcoming-color {
  width: 4px;
  height: 100%;
  min-height: 32px;
  border-radius: 2px;
  flex-shrink: 0;
}

.upcoming-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow: hidden;
}

.upcoming-title {
  font-size: 13px;
  font-weight: 500;
  color: #1f1f1f;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.upcoming-time {
  font-size: 11px;
  color: #91918e;
}

/* Responsive */
@media (max-width: 1200px) {
  .info-sidebar {
    display: none;
  }
}

@media (max-width: 900px) {
  .calendar-sidebar {
    display: none;
  }

  .schedule-page {
    margin: 0 -16px;
  }
}

@media (max-width: 768px) {
  .calendar-header {
    flex-wrap: wrap;
    gap: 12px;
    padding: 12px 16px;
  }

  .header-left {
    width: 100%;
  }

  .header-center {
    width: 100%;
    justify-content: center;
  }

  .day-column {
    min-width: 80px;
  }

  .week-grid {
    overflow-x: auto;
  }
}
</style>
