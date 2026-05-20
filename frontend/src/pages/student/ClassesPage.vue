<template>
  <div class="my-classes-page">
    <!-- Page Header -->
    <div class="page-header">
      <h1 class="page-title">My Classes</h1>
      <p class="page-subtitle">View and manage your enrolled classes</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <span>Loading your classes...</span>
    </div>

    <!-- Empty State -->
    <div v-else-if="enrolledClasses.length === 0" class="empty-state-container">
      <div class="empty-icon">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20" stroke="currentColor" stroke-width="2"/>
          <path d="M6.5 2H20V22H6.5C5.83696 22 5.20107 21.7366 4.73223 21.2678C4.26339 20.7989 4 20.163 4 19.5V4.5C4 3.83696 4.26339 3.20107 4.73223 2.73223C5.20107 2.26339 5.83696 2 6.5 2Z" stroke="currentColor" stroke-width="2"/>
        </svg>
      </div>
      <h2>No classes yet</h2>
      <p>You haven't enrolled in any classes. Start by browsing available classes.</p>
      <button class="browse-btn" @click="goToBrowseClasses">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Browse Classes
      </button>
    </div>

    <!-- Classes Content -->
    <template v-else>
      <!-- Classes Section -->
      <div class="section">
        <div class="section-header">
          <svg class="section-icon" viewBox="0 0 24 24" fill="none">
            <path d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20" stroke="currentColor" stroke-width="2"/>
            <path d="M6.5 2H20V22H6.5C5.83696 22 5.20107 21.7366 4.73223 21.2678C4.26339 20.7989 4 20.163 4 19.5V4.5C4 3.83696 4.26339 3.20107 4.73223 2.73223C5.20107 2.26339 5.83696 2 6.5 2Z" stroke="currentColor" stroke-width="2"/>
          </svg>
          <span class="section-title">Enrolled classes</span>
          <span class="class-count">{{ enrolledClasses.length }}</span>
        </div>

        <div class="classes-grid">
          <div
            v-for="cls in enrolledClasses"
            :key="cls.classId"
            class="class-card"
            @click="viewClassDetails(cls.classId)"
          >
            <div class="card-icon" :class="getSubjectColorClass(cls.subjectName)">
              <svg v-if="cls.subjectName.toLowerCase() === 'physics'" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5"/>
                <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" transform="rotate(60 12 12)"/>
                <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" transform="rotate(120 12 12)"/>
              </svg>
              <svg v-else-if="cls.subjectName.toLowerCase() === 'math'" viewBox="0 0 24 24" fill="none">
                <path d="M4 12h16M12 4v16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
              <svg v-else-if="cls.subjectName.toLowerCase() === 'chemistry'" viewBox="0 0 24 24" fill="none">
                <path d="M9 3h6v5l4 9a2 2 0 01-2 3H7a2 2 0 01-2-3l4-9V3z" stroke="currentColor" stroke-width="2"/>
                <path d="M9 3h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
              <svg v-else-if="cls.subjectName.toLowerCase() === 'biology'" viewBox="0 0 24 24" fill="none">
                <path d="M12 3c0 0-5 4-5 9s5 9 5 9" stroke="currentColor" stroke-width="2"/>
                <path d="M12 3c0 0 5 4 5 9s-5 9-5 9" stroke="currentColor" stroke-width="2"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none">
                <path d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20" stroke="currentColor" stroke-width="2"/>
                <path d="M6.5 2H20V22H6.5C5.83696 22 5.20107 21.7366 4.73223 21.2678C4.26339 20.7989 4 20.163 4 19.5V4.5C4 3.83696 4.26339 3.20107 4.73223 2.73223C5.20107 2.26339 5.83696 2 6.5 2Z" stroke="currentColor" stroke-width="2"/>
              </svg>
            </div>
            <div class="card-content">
              <span class="card-title">{{ cls.subjectName }}</span>
              <span class="card-description">{{ getDefaultDescription(cls.subjectName) }}</span>
            </div>
            <div class="card-meta">
              <div class="meta-item">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" stroke-width="2"/>
                  <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                <span>{{ formatSchedule(cls) }}</span>
              </div>
              <div class="meta-item">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" stroke-width="2"/>
                  <circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="2"/>
                </svg>
                <span>{{ cls.tutorName }}</span>
              </div>
            </div>
            <div class="card-arrow">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, inject } from 'vue'
import { useRouter } from 'vue-router'
import { studentApi, type EnrolledClass } from '@/api/student'

const router = useRouter()
const loading = ref(true)
const enrolledClasses = ref<EnrolledClass[]>([])

const studentData = inject<any>('studentData', null)

onMounted(async () => {
  await loadClasses()
})

async function loadClasses() {
  loading.value = true
  try {
    if (studentData?.enrolledClasses?.value?.length > 0) {
      enrolledClasses.value = studentData.enrolledClasses.value
    } else {
      const data = await studentApi.getEnrolledClasses()
      enrolledClasses.value = data || []
    }
  } catch (error) {
    console.error('Error loading classes:', error)
    enrolledClasses.value = []
  } finally {
    loading.value = false
  }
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

function getDefaultDescription(subject: string): string {
  const descriptions: Record<string, string> = {
    'Physics': 'Advanced mechanics and modern physics',
    'Math': 'Calculus and mathematical reasoning',
    'Chemistry': 'Chemical reactions and structures',
    'Biology': 'Genetics and life sciences',
    'English': 'Analytical writing and textual analysis',
  }
  return descriptions[subject] || `${subject} tutoring program`
}

function formatSchedule(cls: EnrolledClass) {
  const dayMap: Record<string, string> = {
    monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed',
    thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun'
  }

  const [h, m] = cls.startTime.split(':').map(Number)
  const hour = h % 12 || 12
  const ampm = h >= 12 ? 'pm' : 'am'

  return `${dayMap[cls.dayOfWeek.toLowerCase()] || cls.dayOfWeek}, ${hour}:${m.toString().padStart(2, '0')}${ampm}`
}

function viewClassDetails(classId: string) {
  router.push(`/student/classes/${classId}`)
}

function goToBrowseClasses() {
  router.push('/student/class-selection')
}
</script>

<style scoped>
.my-classes-page {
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
.empty-state-container {
  text-align: center;
  padding: 80px 40px;
}

.empty-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 24px;
  color: rgba(0, 0, 0, 0.2);
}

.empty-icon svg {
  width: 100%;
  height: 100%;
}

.empty-state-container h2 {
  font-size: 20px;
  font-weight: 600;
  color: #37352f;
  margin: 0 0 8px 0;
}

.empty-state-container p {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.5);
  margin: 0 0 24px 0;
  max-width: 300px;
  margin-left: auto;
  margin-right: auto;
}

.browse-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #2383e2;
  color: white;
  border: none;
  border-radius: 3px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.1s;
}

.browse-btn:hover {
  background: #1a6bc2;
}

.browse-btn svg {
  width: 16px;
  height: 16px;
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

.class-count {
  background: rgba(0, 0, 0, 0.06);
  color: rgba(0, 0, 0, 0.5);
  font-size: 12px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 10px;
  margin-left: 8px;
}

/* Classes Grid */
.classes-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.class-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background: white;
  border-radius: 3px;
  border: 1px solid rgba(0, 0, 0, 0.09);
  box-shadow: rgba(15, 15, 15, 0.03) 0px 0px 0px 1px, rgba(15, 15, 15, 0.03) 0px 2px 4px;
  cursor: pointer;
  transition: all 0.1s;
}

.class-card:hover {
  background: #fafafa;
  box-shadow: rgba(15, 15, 15, 0.05) 0px 0px 0px 1px, rgba(15, 15, 15, 0.08) 0px 3px 6px;
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-icon svg {
  width: 24px;
  height: 24px;
}

.card-icon.color-purple {
  background: #e8deee;
  color: #9065b0;
}

.card-icon.color-blue {
  background: #d3e5ef;
  color: #2383e2;
}

.card-icon.color-orange {
  background: #feebc8;
  color: #c05621;
}

.card-icon.color-green {
  background: #c6f6d5;
  color: #276749;
}

.card-icon.color-yellow {
  background: #fefcbf;
  color: #975a16;
}

.card-icon.color-default {
  background: rgba(0, 0, 0, 0.04);
  color: rgba(0, 0, 0, 0.6);
}

.card-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #37352f;
}

.card-description {
  font-size: 13px;
  color: rgba(0, 0, 0, 0.5);
}

.card-meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.5);
}

.meta-item svg {
  width: 14px;
  height: 14px;
  opacity: 0.6;
}

.card-arrow {
  width: 24px;
  height: 24px;
  color: rgba(0, 0, 0, 0.3);
  flex-shrink: 0;
}

.card-arrow svg {
  width: 100%;
  height: 100%;
}

/* Responsive */
@media (max-width: 768px) {
  .page-header {
    padding: 32px 0 24px;
  }

  .page-title {
    font-size: 28px;
  }

  .class-card {
    flex-wrap: wrap;
    gap: 12px;
  }

  .card-meta {
    width: 100%;
    flex-direction: row;
    gap: 16px;
  }

  .card-arrow {
    display: none;
  }
}
</style>
