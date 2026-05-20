<template>
  <div class="signup-page">

    <!-- Header: Logo and Brand Name -->
    <header class="header">
      <div 
        class="logo-section" 
        @click.stop="navigateToLanding" 
        role="button" 
        tabindex="0" 
        @keyup.enter="navigateToLanding"
      >
        <img
          src="/logo.png"
          alt="Ryse Logo"
          class="header-logo"
        />
        <span class="header-brand">Ryse Academy</span>
      </div>
    </header>

    <!-- Centered Glass Card -->
    <main class="main-content">
      <!-- Verification Pending Screen -->
      <div v-if="showVerificationPending" class="glass-card verification-card">
        <div class="card-header">
          <div class="card-brand">
            <img
              src="/logo.png"
              alt="Ryse Logo"
              class="card-logo"
            />
            <span class="card-brand-text"><span class="brand-ryse">Ryse</span> <span class="brand-academy">Academy</span></span>
          </div>
        </div>

        <div class="verification-content">
          <div class="email-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="2"></rect>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
            </svg>
          </div>
          <h2 class="verification-title">Check your email</h2>
          <p class="verification-text">
            We've sent a verification link to<br />
            <strong>{{ registeredEmail }}</strong>
          </p>
          <p class="verification-subtext">
            Click the link in the email to verify your account and start using Ryse Academy.
          </p>

          <div class="resend-section">
            <p class="resend-text">Didn't receive the email?</p>
            <button
              @click="handleResendEmail"
              class="btn-resend"
              :disabled="resendCooldown > 0 || resendLoading"
            >
              <span v-if="resendLoading">Sending...</span>
              <span v-else-if="resendCooldown > 0">Resend in {{ resendCooldown }}s</span>
              <span v-else>Resend verification email</span>
            </button>
            <p v-if="resendSuccess" class="resend-success">Verification email sent!</p>
            <p v-if="resendError" class="resend-error">{{ resendError }}</p>
          </div>

          <button @click="navigateToLogin" class="btn-login">
            Go to Login
          </button>
        </div>
      </div>

      <!-- Signup Form -->
      <div v-else class="glass-card">
        <!-- Card Header with Selected Class -->
        <div class="card-header-row">
          <div class="card-header">
            <div class="card-brand">
              <img
                src="/logo.png"
                alt="Ryse Logo"
                class="card-logo"
              />
              <span class="card-brand-text"><span class="brand-ryse">Ryse</span> <span class="brand-academy">Academy</span></span>
            </div>
            <h1 class="page-title">Sign up</h1>
          </div>

          <!-- Selected Class Card -->
          <div v-if="selectedClass" class="selected-class-card">
            <img :src="selectedClass.image" :alt="selectedClass.name" class="selected-class-image" />
            <div class="selected-class-info">
              <p>Selected</p>
              <p>class</p>
            </div>
          </div>
        </div>

        <!-- Signup Form -->
        <form @submit.prevent="handleSignup" class="signup-form">
          <div class="form-group">
            <label for="fullName">Name</label>
            <input
              type="text"
              id="fullName"
              v-model="fullName"
              placeholder="Enter your full name"
              required
            />
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <input
              type="email"
              id="email"
              v-model="email"
              placeholder="username@gmail.com"
              required
            />
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <div class="password-input-wrapper">
              <input
                :type="showPassword ? 'text' : 'password'"
                id="password"
                v-model="password"
                placeholder="Password"
                required
              />
              <button type="button" class="toggle-password" @click="togglePassword">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              </button>
            </div>
          </div>

          <div class="form-group">
            <label for="confirmPassword">Confirm Password</label>
            <div class="password-input-wrapper">
              <input
                :type="showConfirmPassword ? 'text' : 'password'"
                id="confirmPassword"
                v-model="confirmPassword"
                placeholder="Password"
                required
              />
              <button type="button" class="toggle-password" @click="toggleConfirmPassword">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              </button>
            </div>
          </div>

          <!-- Student or Tutor Toggle -->
          <div class="role-selection">
            <label class="role-label">Are you a student or tutor?</label>
            <div class="role-toggle">
              <button
                type="button"
                class="role-button"
                :class="{ 'active': userRole === 'student' }"
                @click="userRole = 'student'"
              >
                Student
              </button>
              <button
                type="button"
                class="role-button"
                :class="{ 'active': userRole === 'tutor' }"
                @click="userRole = 'tutor'"
              >
                Tutor
              </button>
            </div>
          </div>

          <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>

          <button type="submit" class="btn-signup">Sign Up</button>
        </form>

        <!-- Login Redirect -->
        <div class="login-redirect">
          <span class="login-text">Already have an account?</span>
          <a @click="navigateToLogin" class="login-link">Login</a>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { authApi } from '@/api/auth'

interface ClassOption {
  day: string
  name: string
  time: string
  description: string
  spotsAvailable: number
  image: string
}

const router = useRouter()
const route = useRoute()

const fullName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const errorMessage = ref('')
const userRole = ref<'student' | 'tutor'>('student')

// Verification pending state
const showVerificationPending = ref(false)
const registeredEmail = ref('')
const resendLoading = ref(false)
const resendCooldown = ref(0)
const resendSuccess = ref(false)
const resendError = ref('')

// Available classes (same as ClassSelectionPage)
const availableClasses: ClassOption[] = [
  {
    day: 'Monday',
    name: 'Math 101',
    time: '10:00 AM',
    description: 'This class covers module x with tutor',
    spotsAvailable: 5,
    image: 'https://www.figma.com/api/mcp/asset/64916829-1030-4f30-89c9-b675efeb5282'
  },
  {
    day: 'Wednesday',
    name: 'Physics',
    time: '2:00 PM',
    description: 'This class covers module x with tutor',
    spotsAvailable: 3,
    image: 'https://www.figma.com/api/mcp/asset/5b808951-ecb4-4553-99ba-2b034d0c1624'
  },
  {
    day: 'Friday',
    name: 'Chemistry',
    time: '11:00 AM',
    description: 'This class covers module x with tutor',
    spotsAvailable: 7,
    image: 'https://www.figma.com/api/mcp/asset/bce84de1-905b-4c86-b9df-fcde52cdc16e'
  }
]

// Get selected class from query params
const selectedClassIndex = route.query.classIndex
const selectedClass = computed(() => {
  if (selectedClassIndex !== undefined && selectedClassIndex !== null) {
    const index = parseInt(selectedClassIndex as string)
    if (!isNaN(index) && index >= 0 && index < availableClasses.length) {
      return availableClasses[index]
    }
  }
  return null
})

const togglePassword = () => {
  showPassword.value = !showPassword.value
}

const toggleConfirmPassword = () => {
  showConfirmPassword.value = !showConfirmPassword.value
}

const handleSignup = async () => {
  errorMessage.value = ''

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match!'
    return
  }

  if (password.value.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters'
    return
  }

  try {
    await authApi.register({
      name: fullName.value,
      email: email.value,
      password: password.value,
      accountType: userRole.value,
    })

    // Success! Show verification pending screen
    registeredEmail.value = email.value
    showVerificationPending.value = true
  } catch (err: any) {
    if (err.response?.data?.details) {
      errorMessage.value = err.response.data.details.join(' ')
    } else if (err.response?.data?.error) {
      errorMessage.value = err.response.data.error
    } else {
      errorMessage.value = 'Registration failed. Please try again.'
    }
  }
}

const handleResendEmail = async () => {
  resendLoading.value = true
  resendSuccess.value = false
  resendError.value = ''

  try {
    await authApi.resendVerificationEmail(registeredEmail.value)
    resendSuccess.value = true

    // Start 60 second cooldown
    resendCooldown.value = 60
    const interval = setInterval(() => {
      resendCooldown.value--
      if (resendCooldown.value <= 0) {
        clearInterval(interval)
      }
    }, 1000)
  } catch (err: any) {
    resendError.value = err.response?.data?.error || 'Failed to send email. Please try again.'
  } finally {
    resendLoading.value = false
  }
}

const navigateToLogin = () => {
  router.push('/login')
}

const navigateToLanding = () => {
  router.push('/')
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;700;800&display=swap');

/* ============================================
   BASE STYLES - Mobile First
   ============================================ */
.signup-page {
  position: relative;
  width: 100%;
  min-height: 100vh;
  overflow-x: hidden;
  font-family: 'Inter', sans-serif;
}

/* Background Image */
.signup-page::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('/background-image.png') center center / cover no-repeat;
  opacity: 0.85;
  pointer-events: none;
  z-index: 0;
}

/* Dark overlay for better contrast */
.signup-page::after {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.15);
  pointer-events: none;
  z-index: 1;
}

/* ============================================
   HEADER - Mobile
   ============================================ */
.header {
  position: relative;
  z-index: 10;
  padding: 20px 24px;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: opacity 0.2s ease;
  user-select: none;
}

.logo-section:hover {
  opacity: 0.8;
}

.logo-section:active {
  opacity: 0.6;
}

.header-logo {
  width: 45px;
  height: 51px;
  object-fit: contain;
}

.header-brand {
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  font-size: 24px;
  color: #82312d;
  letter-spacing: -1.2px;
}

/* ============================================
   MAIN CONTENT - Mobile
   ============================================ */
.main-content {
  position: relative;
  z-index: 10;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 20px 20px 40px;
}

/* ============================================
   GLASS CARD - Mobile
   ============================================ */
.glass-card {
  width: 100%;
  max-width: 340px;
  background: rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10.672px);
  -webkit-backdrop-filter: blur(10.672px);
  border-radius: 20px;
  padding: 21px 20px;
  display: flex;
  flex-direction: column;
}

/* Card Header Row */
.card-header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.card-header {
  flex: 1;
}

/* Selected Class Card */
.selected-class-card {
  display: none;
}

.card-brand {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.card-logo {
  width: 30px;
  height: 34px;
  object-fit: contain;
}

.card-brand-text {
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  font-size: 15px;
}

.brand-ryse,
.brand-academy {
  color: #82312d;
}

.page-title {
  font-family: 'Inter', sans-serif;
  font-weight: 800;
  font-size: 36px;
  color: #333;
  margin: 0;
  line-height: 1.2;
}

/* ============================================
   SIGNUP FORM - Mobile
   ============================================ */
.signup-form {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}

.form-group label {
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 400;
  color: #333;
}

.form-group input {
  height: 44px;
  padding: 12px 16px;
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 300;
  border: 1px solid #bfbfbf;
  border-radius: 4px;
  background: white;
  color: #333;
  width: 100%;
  box-sizing: border-box;
}

.form-group input::placeholder {
  color: #333;
  font-weight: 300;
}

.form-group input:focus {
  outline: none;
  border-color: #82312d;
}

/* Password Input */
.password-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.password-input-wrapper input {
  padding-right: 44px;
}

.toggle-password {
  position: absolute;
  right: 14px;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  color: #666;
}

.toggle-password:hover {
  color: #82312d;
}

/* Role Selection */
.role-selection {
  margin-bottom: 16px;
}

.role-label {
  display: block;
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 400;
  color: #333;
  margin-bottom: 8px;
}

.role-toggle {
  display: flex;
  gap: 12px;
}

.role-button {
  flex: 1;
  height: 43px;
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 400;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  background: white;
  color: #333;
  transition: all 0.2s;
}

.role-button:hover {
  background: #f5f5f5;
}

.role-button.active {
  background: #83322e;
  color: white;
  font-weight: 500;
}

/* Error Message */
.error-message {
  color: #d32f2f;
  font-size: 13px;
  margin-bottom: 16px;
  text-align: center;
}

/* Sign Up Button */
.btn-signup {
  height: 40px;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 700;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background: #83322e;
  color: white;
  transition: background-color 0.2s, transform 0.2s;
}

.btn-signup:hover {
  background: #6b2825;
  transform: scale(1.02);
}

/* ============================================
   LOGIN REDIRECT - Mobile
   ============================================ */
.login-redirect {
  margin-top: 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 4px;
}

.login-text {
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: #333;
}

.login-link {
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #82312d;
  cursor: pointer;
  text-decoration: none;
}

.login-link:hover {
  text-decoration: underline;
}

/* ============================================
   VERIFICATION PENDING STYLES
   ============================================ */
.verification-card {
  text-align: center;
}

.verification-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
}

.email-icon {
  color: #82312d;
  margin-bottom: 20px;
}

.verification-title {
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  font-size: 28px;
  color: #333;
  margin: 0 0 16px 0;
}

.verification-text {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  color: #555;
  margin: 0 0 8px 0;
  line-height: 1.5;
}

.verification-text strong {
  color: #333;
}

.verification-subtext {
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  color: #777;
  margin: 0 0 24px 0;
  line-height: 1.5;
}

.resend-section {
  margin-bottom: 24px;
  width: 100%;
}

.resend-text {
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  color: #555;
  margin: 0 0 12px 0;
}

.btn-resend {
  background: transparent;
  border: 2px solid #82312d;
  color: #82312d;
  padding: 10px 24px;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 600;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-resend:hover:not(:disabled) {
  background: #82312d;
  color: white;
}

.btn-resend:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.resend-success {
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  color: #4CAF50;
  margin: 12px 0 0 0;
}

.resend-error {
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  color: #d32f2f;
  margin: 12px 0 0 0;
}

.btn-login {
  width: 100%;
  height: 40px;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 700;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background: #83322e;
  color: white;
  transition: background-color 0.2s, transform 0.2s;
}

.btn-login:hover {
  background: #6b2825;
  transform: scale(1.02);
}

/* ============================================
   TABLET (480px - 768px)
   ============================================ */
@media (min-width: 480px) {
  .header {
    padding: 24px 32px;
  }

  .header-logo {
    width: 50px;
    height: 57px;
  }

  .header-brand {
    font-size: 28px;
  }

  .glass-card {
    max-width: 380px;
    padding: 25px 24px;
    border-radius: 22px;
  }

  .card-logo {
    width: 34px;
    height: 38px;
  }

  .card-brand-text {
    font-size: 16px;
  }

  .page-title {
    font-size: 40px;
  }

  .form-group input {
    height: 46px;
  }

  .login-redirect {
    flex-direction: row;
    gap: 6px;
  }
}

/* ============================================
   TABLET LANDSCAPE (768px - 1024px)
   ============================================ */
@media (min-width: 768px) {
  .header {
    padding: 32px 48px;
  }

  .header-logo {
    width: 60px;
    height: 68px;
  }

  .header-brand {
    font-size: 32px;
    letter-spacing: -1.5px;
  }

  .main-content {
    padding: 40px 48px 60px;
  }

  .glass-card {
    max-width: 440px;
    padding: 29px 36px;
    border-radius: 24px;
  }

  .card-logo {
    width: 36px;
    height: 40px;
  }

  .card-brand-text {
    font-size: 17px;
  }

  .page-title {
    font-size: 44px;
  }

  .form-group {
    margin-bottom: 18px;
  }

  .form-group input {
    height: 48px;
    padding: 14px 16px;
  }

  .btn-signup {
    height: 42px;
  }

  .login-redirect {
    margin-top: 32px;
    gap: 8px;
  }

  .login-text,
  .login-link {
    font-size: 14px;
  }
}

/* ============================================
   DESKTOP (1024px+) - Figma Ratios
   ============================================ */
@media (min-width: 1024px) {
  .signup-page {
    height: 100vh;
    overflow: hidden;
  }

  .background-image {
    position: absolute;
  }

  /* Header - positioned like Figma */
  .header {
    position: absolute;
    top: 0;
    left: 0;
    padding: 0;
    padding-top: 6.389vh;
    padding-left: 5.625vw;
  }

  .logo-section {
    gap: 4px;
  }

  .header-logo {
    width: clamp(60px, 4.0625vw, 78px);
    height: clamp(68px, 8.241vh, 89px);
  }

  .header-brand {
    font-size: clamp(28px, 2.083vw, 40px);
    letter-spacing: -2px;
  }

  /* Main Content - centered card */
  .main-content {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0;
  }

  /* Glass Card */
  .glass-card {
    width: clamp(380px, 26vw, 500px);
    min-height: clamp(444px, 54.4vh, 574px);
    max-width: none;
    padding: clamp(21px, 2.5vh, 29px) clamp(40px, 3.2vw, 60px);
    border-radius: clamp(18px, 1.25vw, 24px);
  }

  .card-header-row {
    margin-bottom: clamp(16px, 1.852vh, 20px);
  }

  .card-header {
    margin-bottom: 0;
  }

  /* Selected Class Card - visible on desktop */
  .selected-class-card {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #d9d9d9;
    border-radius: 30px;
    padding: 12px 16px;
    min-width: 140px;
  }

  .selected-class-image {
    width: 55px;
    height: 55px;
    border-radius: 50%;
    object-fit: cover;
  }

  .selected-class-info {
    font-family: 'Inter', sans-serif;
    font-size: 12px;
    font-weight: 400;
    color: #000;
    text-align: center;
  }

  .selected-class-info p {
    margin: 0;
    line-height: 1.3;
  }

  .card-logo {
    width: clamp(30px, 1.927vw, 37px);
    height: clamp(34px, 3.889vh, 42px);
  }

  .card-brand-text {
    font-size: clamp(15px, 0.9375vw, 18px);
  }

  .page-title {
    font-size: clamp(36px, 2.5vw, 48px);
  }

  .form-group {
    margin-bottom: clamp(16px, 1.852vh, 20px);
  }

  .form-group input {
    height: clamp(40px, 4.444vh, 48px);
    padding: clamp(12px, 1.481vh, 16px);
  }

  .btn-signup {
    height: clamp(32px, 3.333vh, 36px);
    font-size: clamp(12px, 0.729vw, 14px);
  }

  .login-redirect {
    margin-top: auto;
    padding-top: clamp(24px, 2.963vh, 32px);
  }

  .login-text,
  .login-link {
    font-size: clamp(12px, 0.729vw, 14px);
  }
}

/* ============================================
   LARGE DESKTOP (1440px+)
   ============================================ */
@media (min-width: 1440px) {
  .header {
    padding-top: calc(69 * 100vh / 1080);
    padding-left: calc(108 * 100vw / 1920);
  }
}

/* ============================================
   EXTRA LARGE DESKTOP (1920px+)
   ============================================ */
@media (min-width: 1920px) {
  .header {
    padding-top: 69px;
    padding-left: 108px;
  }

  .header-logo {
    width: 78px;
    height: 89px;
  }

  .header-brand {
    font-size: 40px;
  }

  .glass-card {
    width: 500px;
    min-height: 574px;
    padding: 29px 60px;
    border-radius: 24px;
  }

  .card-logo {
    width: 37px;
    height: 42px;
  }

  .card-brand-text {
    font-size: 18px;
  }

  .page-title {
    font-size: 48px;
  }

  .form-group {
    margin-bottom: 20px;
  }

  .form-group input {
    height: 48px;
    padding: 16px;
  }

  .btn-signup {
    height: 36px;
    font-size: 14px;
  }

  .login-redirect {
    padding-top: 32px;
  }

  .login-text,
  .login-link {
    font-size: 14px;
  }
}

/* ============================================
   SMALL MOBILE (< 360px)
   ============================================ */
@media (max-width: 360px) {
  .header {
    padding: 16px;
  }

  .header-logo {
    width: 36px;
    height: 41px;
  }

  .header-brand {
    font-size: 20px;
  }

  .main-content {
    padding: 12px 12px 32px;
  }

  .glass-card {
    padding: 24px 18px;
    border-radius: 16px;
  }

  .card-logo {
    width: 26px;
    height: 30px;
  }

  .card-brand-text {
    font-size: 13px;
  }

  .page-title {
    font-size: 30px;
  }

  .form-group label {
    font-size: 12px;
  }

  .form-group input {
    height: 40px;
    font-size: 12px;
  }

  .btn-signup {
    height: 38px;
    font-size: 13px;
  }

  .login-text,
  .login-link {
    font-size: 11px;
  }
}
</style>
