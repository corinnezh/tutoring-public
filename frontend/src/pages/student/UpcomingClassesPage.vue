<template>
  <div class="upcoming-classes-page">
    <div class="page-header">
      <button class="back-btn" @click="$router.back()">
        <svg viewBox="0 0 24 24" fill="none" width="20" height="20">
          <path d="M15 18l-6-6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Back
      </button>
      <h1 class="page-title">All Upcoming Classes</h1>
    </div>

    <div class="classes-list">
      <div v-if="loading" class="loading-state">
        <p>Loading classes...</p>
      </div>
      <div v-else-if="enrolledClasses.length === 0" class="empty-state">
        <p>No upcoming classes</p>
      </div>
      <div
        v-else
        v-for="cls in enrolledClasses"
        :key="cls.classId"
        class="class-card"
        @click="handleSelectClass(cls)"
      >
        <div class="class-icon">
          <svg viewBox="0 0 24 24" fill="none" width="24" height="24">
            <circle cx="12" cy="12" r="9" stroke="#727272" stroke-width="1.5"/>
            <path d="M12 7v5l3 3" stroke="#727272" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="class-details">
          <span class="class-title">Module 5 {{ cls.subjectName }}</span>
          <span class="class-tutor">Tutor: {{ cls.tutorName }}</span>
          <span class="class-day">{{ formatDayOfWeek(cls.dayOfWeek) }}</span>
        </div>
        <div class="class-time">
          <span class="class-date">{{ getNextClassDate(cls) }}</span>
          <span class="class-hours">{{ formatUpcomingTimeRange(cls.startTime, cls.durationMinutes) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, computed } from 'vue'
import { useRouter } from 'vue-router'
import type { EnrolledClass } from '@/api/student'

const router = useRouter()

const studentData = inject<{
  enrolledClasses: { value: EnrolledClass[] }
  loading: { value: boolean }
  selectedClass: { value: EnrolledClass | null }
}>('studentData')

const enrolledClasses = computed(() => studentData?.enrolledClasses.value || [])
const loading = computed(() => studentData?.loading.value || false)

function handleSelectClass(cls: EnrolledClass) {
  if (studentData) {
    studentData.selectedClass.value = cls
  }
  router.push('/student/class-selection')
}

function formatDayOfWeek(day: string): string {
  const days: Record<string, string> = {
    monday: 'Monday',
    tuesday: 'Tuesday',
    wednesday: 'Wednesday',
    thursday: 'Thursday',
    friday: 'Friday',
    saturday: 'Saturday',
    sunday: 'Sunday',
  }
  return days[day.toLowerCase()] || day
}

function getNextClassDate(cls: EnrolledClass): string {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  const today = new Date()
  const targetDay = days.indexOf(cls.dayOfWeek.toLowerCase())
  const currentDay = today.getDay()

  let daysUntil = targetDay - currentDay
  if (daysUntil <= 0) daysUntil += 7

  const nextDate = new Date(today)
  nextDate.setDate(today.getDate() + daysUntil)

  return `${nextDate.getDate()}/${nextDate.getMonth() + 1}`
}

function formatUpcomingTimeRange(startTime: string, duration: number): string {
  const [h, m] = startTime.split(':').map(Number)
  const startDate = new Date()
  startDate.setHours(h, m, 0)
  const endDate = new Date(startDate.getTime() + duration * 60000)

  const format = (date: Date) => {
    const hour = date.getHours()
    const ampm = hour >= 12 ? 'pm' : 'am'
    const h12 = hour % 12 || 12
    return `${h12}${ampm}`
  }

  return `${format(startDate)}-${format(endDate)}`
}
</script>

<style scoped>
.upcoming-classes-page {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 24px;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: #727272;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 8px;
  margin-bottom: 16px;
  transition: all 0.15s;
}

.back-btn:hover {
  background: #f1f5f9;
  color: #1a1a1a;
}

.page-title {
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  font-size: 24px;
  color: #1a1a1a;
  margin: 0;
}

.classes-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.loading-state,
.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #727272;
  font-size: 14px;
}

.class-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: white;
  border-radius: 16px;
  padding: 16px 20px;
  cursor: pointer;
  transition: all 0.15s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.class-card:hover {
  background: #f8f9fa;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.class-icon {
  width: 48px;
  height: 48px;
  background: #eff2f7;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.class-details {
  flex: 1;
  min-width: 0;
}

.class-title {
  display: block;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 15px;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.class-tutor {
  display: block;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  font-size: 13px;
  color: #727272;
  margin-bottom: 2px;
}

.class-day {
  display: block;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  font-size: 12px;
  color: #83322e;
}

.class-time {
  text-align: right;
  flex-shrink: 0;
}

.class-date {
  display: block;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 14px;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.class-hours {
  display: block;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  font-size: 12px;
  color: #727272;
}

@media (max-width: 768px) {
  .upcoming-classes-page {
    padding: 16px;
  }

  .page-title {
    font-size: 20px;
  }

  .class-card {
    padding: 14px 16px;
  }
}
</style>
