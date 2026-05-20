<template>
  <div class="pending-page">
    <!-- Header -->
    <header class="page-header">
      <div class="header-content">
        <img
          src="/logo.png"
          alt="Ryse Logo"
          class="logo-img"
        />
        <span class="logo-text">Ryse Academy</span>
      </div>
    </header>

    <main class="pending-content">
      <div class="pending-card">
        <!-- Success Icon -->
        <div class="success-icon">
          <svg viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="45" stroke="#82312d" stroke-width="3" fill="none" opacity="0.2"/>
            <circle cx="50" cy="50" r="35" fill="#82312d" opacity="0.1"/>
            <path d="M30 50L42 62L70 34" stroke="#82312d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>

        <h1>Enrollment Request Submitted!</h1>
        
        <p class="main-message">
          Your enrollment request has been sent to the administrator for approval.
        </p>

        <div v-if="classInfo" class="class-info">
          <h3>{{ classInfo.subject }}</h3>
          <p class="tutor-name">with {{ classInfo.tutorName }}</p>
          <div class="class-details">
            <div class="detail-item">
              <svg viewBox="0 0 20 20" fill="none">
                <path d="M6 2V6M14 2V6M3 10H17M5 4H15C16.1046 4 17 4.89543 17 6V16C17 17.1046 16.1046 18 15 18H5C3.89543 18 3 17.1046 3 16V6C3 4.89543 3.89543 4 5 4Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
              <span>{{ formatSchedule(classInfo.dayOfWeek, classInfo.startTime) }}</span>
            </div>
            <div class="detail-item">
              <svg viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.5"/>
                <path d="M10 6V10L13 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
              <span>{{ classInfo.durationMinutes }} minutes</span>
            </div>
          </div>
        </div>

        <div class="info-box">
          <svg viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.5"/>
            <path d="M10 6V10M10 13H10.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <div>
            <strong>What happens next?</strong>
            <p>An administrator will review your enrollment request. You'll be notified via email once your enrollment is approved. This usually takes 1-2 business days.</p>
          </div>
        </div>

        <div class="action-buttons">
          <button @click="goToDashboard" class="btn-primary">
            Go to Dashboard
          </button>
          <button @click="browseMoreClasses" class="btn-secondary">
            Browse More Classes
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { studentApi } from '@/api/student'

const route = useRoute()
const router = useRouter()
const classInfo = ref<any>(null)

onMounted(async () => {
  const classId = route.params.classId as string
  if (!classId) {
    router.push('/student/class-selection')
    return
  }

  // Try to fetch class info
  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/student/classes/available`)
    const data = await response.json()
    classInfo.value = data.classes.find((c: any) => c.id === classId)
  } catch (error) {
    console.error('Failed to load class info:', error)
  }
})

const formatSchedule = (day: string, time: string) => {
  const days: Record<string, string> = {
    monday: 'Mondays',
    tuesday: 'Tuesdays',
    wednesday: 'Wednesdays',
    thursday: 'Thursdays',
    friday: 'Fridays',
    saturday: 'Saturdays',
    sunday: 'Sundays',
  }
  return `${days[day] || day} at ${time}`
}

const goToDashboard = () => {
  router.push('/student/class-selection')
}

const browseMoreClasses = () => {
  router.push('/student/browse')
}
</script>

<style scoped>
.pending-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #fafafa 0%, #f0f0f0 100%);
  font-family: 'Inter', sans-serif;
}

.page-header {
  background: white;
  padding: 20px 40px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.header-content {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 1200px;
  margin: 0 auto;
}

.logo-img {
  width: 48px;
  height: 55px;
}

.logo-text {
  font-size: 28px;
  font-weight: 700;
  color: #82312d;
  letter-spacing: -1.4px;
}

.pending-content {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 95px);
  padding: 40px 20px;
}

.pending-card {
  background: white;
  border-radius: 16px;
  padding: 48px 40px;
  max-width: 600px;
  width: 100%;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.success-icon {
  margin: 0 auto 32px;
  width: 100px;
  height: 100px;
}

.success-icon svg {
  width: 100%;
  height: 100%;
  animation: scaleIn 0.5s ease-out;
}

@keyframes scaleIn {
  from {
    transform: scale(0);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.pending-card h1 {
  font-size: 32px;
  font-weight: 700;
  color: #333;
  margin: 0 0 16px 0;
}

.main-message {
  font-size: 18px;
  color: #666;
  line-height: 1.6;
  margin: 0 0 32px 0;
}

.class-info {
  background: #fafafa;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 32px;
}

.class-info h3 {
  font-size: 24px;
  font-weight: 700;
  color: #333;
  margin: 0 0 8px 0;
}

.tutor-name {
  font-size: 16px;
  color: #666;
  margin: 0 0 20px 0;
}

.class-details {
  display: flex;
  justify-content: center;
  gap: 32px;
  flex-wrap: wrap;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  color: #555;
}

.detail-item svg {
  width: 20px;
  height: 20px;
  color: #82312d;
}

.info-box {
  background: #fff3e0;
  border: 1px solid #ffe0b2;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  gap: 16px;
  text-align: left;
  margin-bottom: 32px;
}

.info-box svg {
  width: 24px;
  height: 24px;
  color: #ff9800;
  flex-shrink: 0;
  margin-top: 2px;
}

.info-box strong {
  display: block;
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
}

.info-box p {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin: 0;
}

.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-primary,
.btn-secondary {
  padding: 14px 28px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-family: 'Inter', sans-serif;
}

.btn-primary {
  background: #82312d;
  color: white;
}

.btn-primary:hover {
  background: #6b2825;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(130, 49, 45, 0.3);
}

.btn-secondary {
  background: white;
  color: #82312d;
  border: 2px solid #82312d;
}

.btn-secondary:hover {
  background: #fafafa;
}

@media (max-width: 640px) {
  .pending-card {
    padding: 32px 24px;
  }

  .pending-card h1 {
    font-size: 24px;
  }

  .main-message {
    font-size: 16px;
  }

  .class-details {
    flex-direction: column;
    gap: 12px;
    align-items: center;
  }

  .action-buttons {
    flex-direction: column;
  }

  .btn-primary,
  .btn-secondary {
    width: 100%;
  }
}
</style>