<template>
  <div class="verify-page">
    <div class="verify-container">
      <div class="verify-card">
        <div class="card-header">
          <img
            src="/logo.png"
            alt="Ryse Logo"
            class="logo"
          />
          <h1><span class="brand-ryse">Ryse</span> Academy</h1>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="status-message">
          <div class="spinner"></div>
          <p>Verifying your email...</p>
        </div>

        <!-- Success State -->
        <div v-else-if="success" class="status-message success">
          <div class="success-icon">✓</div>
          <h2>Email Verified!</h2>
          <p>Your email has been successfully verified.</p>
          <button @click="goToLogin" class="btn-primary">
            Continue to Login
          </button>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="status-message error">
          <div class="error-icon">✕</div>
          <h2>Verification Failed</h2>
          <p>{{ error }}</p>
          <button @click="goToLogin" class="btn-secondary">
            Go to Login
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { apiClient } from '@/api/client'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const success = ref(false)
const error = ref('')

onMounted(async () => {
  const token = route.params.token as string

  if (!token) {
    error.value = 'Invalid verification link'
    loading.value = false
    return
  }

  try {
    await apiClient.get(`/auth/verify-email/${token}`)
    success.value = true
  } catch (err: any) {
    error.value = err.response?.data?.error || 'Verification failed. The link may be expired or invalid.'
  } finally {
    loading.value = false
  }
})

const goToLogin = () => {
  router.push('/login')
}
</script>

<style scoped>
.verify-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #2A2A2A;
  padding: 2rem;
}

.verify-container {
  width: 100%;
  max-width: 500px;
}

.verify-card {
  background: #332E2D;
  border-radius: 30px;
  padding: 3rem;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}

.card-header {
  text-align: center;
  margin-bottom: 2rem;
}

.logo {
  width: 60px;
  height: 68px;
  margin-bottom: 1rem;
}

.card-header h1 {
  font-size: 2rem;
  color: white;
  margin: 0;
}

.brand-ryse {
  color: #824946;
  font-weight: bold;
}

.status-message {
  text-align: center;
  color: white;
}

.status-message p {
  font-size: 1rem;
  color: #A29999;
  margin: 1rem 0;
}

.spinner {
  border: 4px solid rgba(130, 73, 70, 0.3);
  border-top: 4px solid #824946;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.success-icon,
.error-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  margin: 0 auto 1rem;
  font-weight: bold;
}

.success-icon {
  background: #4CAF50;
  color: white;
}

.error-icon {
  background: #f44336;
  color: white;
}

.status-message h2 {
  font-size: 1.8rem;
  margin: 1rem 0;
  color: white;
}

.btn-primary,
.btn-secondary {
  margin-top: 2rem;
  padding: 1rem 2rem;
  font-size: 1rem;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  font-weight: bold;
  transition: transform 0.2s;
}

.btn-primary {
  background: #824946;
  color: white;
}

.btn-primary:hover {
  transform: scale(1.05);
}

.btn-secondary {
  background: #555;
  color: white;
}

.btn-secondary:hover {
  transform: scale(1.05);
}
</style>