<template>
  <div class="login-page">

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
      <div class="glass-card">
        <!-- Card Header -->
        <div class="card-header">
          <div class="card-brand">
            <img
              src="/logo.png"
              alt="Ryse Logo"
              class="card-logo"
            />
            <span class="card-brand-text"><span class="brand-ryse">Ryse</span> <span class="brand-academy">Academy</span></span>
          </div>
          <h1 class="login-title">Login</h1>
        </div>

        <!-- Add error message here -->
        <div v-if="error" class="error-message">
          {{ error }}
        </div>

        <!-- Login Form -->
        <form @submit.prevent="handleLogin" class="login-form">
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
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="eye-icon">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              </button>
            </div>
          </div>

          <a href="#" class="forgot-password">Forgot Password?</a>

          <button type="submit" class="btn-signin">Sign in</button>
        </form>

        <!-- Sign Up Redirect -->
        <div class="signup-redirect">
          <span class="signup-text">Don't have an account yet?</span>
          <a @click="navigateToSignup" class="register-link">Register Now</a>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { authApi } from '@/api/auth' 

const router = useRouter()
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const error = ref('')
const loading = ref(false)

const handleLogin = async() => {
   error.value = ''
  loading.value = true

  try {
    await authApi.login({
      email: email.value,
      password: password.value,
    })
    
    // Redirect to dashboard after successful login
    router.push('/dashboard')
  } catch (err: any) {
    if (err.response?.data?.needsVerification) {
      error.value = 'Please verify your email before logging in.'
    } else if (err.response?.data?.error) {
      error.value = err.response.data.error
    } else {
      error.value = 'Login failed. Please try again.'
    }
  } finally {
    loading.value = false
  }
}

const navigateToSignup = () => {
  router.push('/signup')
}

const navigateToLanding = (event?: Event) => {
  if (event) {
    event.preventDefault()
  }
  router.push('/')
}

const togglePassword = () => {
  showPassword.value = !showPassword.value
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;700;800&display=swap');

/* ============================================
   BASE STYLES - Mobile First
   ============================================ */
.login-page {
  position: relative;
  width: 100%;
  min-height: 100vh;
  overflow-x: hidden;
  font-family: 'Inter', sans-serif;
}

/* Background Image */
.login-page::before {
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
.login-page::after {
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
  max-width: 380px;
  background: rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10.672px);
  -webkit-backdrop-filter: blur(10.672px);
  border-radius: 20px;
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
}

/* Card Header */
.card-header {
  margin-bottom: 24px;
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

.login-title {
  font-family: 'Inter', sans-serif;
  font-weight: 800;
  font-size: 36px;
  color: #333;
  margin: 0;
  line-height: 1.2;
}

/* ============================================
   LOGIN FORM - Mobile
   ============================================ */
.login-form {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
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
  z-index: 1;
  color: #666;
}

.eye-icon {
  width: 16px;
  height: 16px;
}

/* Forgot Password */
.forgot-password {
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 300;
  color: #83322e;
  text-decoration: none;
  text-align: right;
  letter-spacing: 0.5px;
  margin-bottom: 20px;
}

.forgot-password:hover {
  text-decoration: underline;
}

/* Sign In Button */
.btn-signin {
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

.btn-signin:hover {
  background: #6b2825;
  transform: scale(1.02);
}

.error-message {
  background: #fee;
  border: 1px solid #fcc;
  color: #c33;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 14px;
}

/* ============================================
   SIGN UP REDIRECT - Mobile
   ============================================ */
.signup-redirect {
  margin-top: 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 4px;
}

.signup-text {
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: #333;
}

.register-link {
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #82312d;
  cursor: pointer;
  text-decoration: none;
}

.register-link:hover {
  text-decoration: underline;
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
    max-width: 420px;
    padding: 36px 32px;
    border-radius: 22px;
  }

  .card-logo {
    width: 34px;
    height: 38px;
  }

  .card-brand-text {
    font-size: 16px;
  }

  .login-title {
    font-size: 40px;
  }

  .form-group input {
    height: 46px;
  }

  .signup-redirect {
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
    max-width: 480px;
    padding: 40px 48px;
    border-radius: 24px;
  }

  .card-logo {
    width: 36px;
    height: 40px;
  }

  .card-brand-text {
    font-size: 17px;
  }

  .login-title {
    font-size: 44px;
  }

  .form-group {
    margin-bottom: 18px;
  }

  .form-group input {
    height: 48px;
    padding: 14px 16px;
  }

  .forgot-password {
    font-size: 14px;
    margin-bottom: 24px;
  }

  .btn-signin {
    height: 42px;
  }

  .signup-redirect {
    margin-top: 32px;
    gap: 8px;
  }

  .signup-text,
  .register-link {
    font-size: 14px;
  }
}

/* ============================================
   DESKTOP (1024px+) - Figma Ratios
   ============================================ */
@media (min-width: 1024px) {
  .login-page {
    height: 100vh;
    overflow: hidden;
  }

  .background-image {
    position: absolute;
  }

  /* Header - positioned like Figma: (108, 69) on 1920x1080 */
  .header {
    position: absolute;
    top: 0;
    left: 0;
    padding: 0;
    /* 69/1080 = 6.389%, 108/1920 = 5.625% */
    padding-top: 6.389vh;
    padding-left: 5.625vw;
  }

  .logo-section {
    gap: 4px;
  }

  /* Logo: 78x89 */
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

  /* Glass Card - 546x674 on 1920x1080 */
  /* 546/1920 = 28.4375%, 674/1080 = 62.407% */
  .glass-card {
    width: clamp(420px, 28.4375vw, 546px);
    min-height: clamp(520px, 62.407vh, 674px);
    max-width: none;
    padding: clamp(28px, 3.333vh, 36px) clamp(48px, 3.75vw, 72px);
    border-radius: clamp(18px, 1.25vw, 24px);
  }

  .card-header {
    margin-bottom: clamp(24px, 2.963vh, 32px);
  }

  /* Card Logo: 37x42 */
  .card-logo {
    width: clamp(30px, 1.927vw, 37px);
    height: clamp(34px, 3.889vh, 42px);
  }

  .card-brand-text {
    font-size: clamp(15px, 0.9375vw, 18px);
  }

  .login-title {
    font-size: clamp(36px, 2.5vw, 48px);
  }

  .form-group {
    margin-bottom: clamp(16px, 1.852vh, 20px);
  }

  .form-group input {
    height: clamp(40px, 4.444vh, 48px);
    padding: clamp(12px, 1.481vh, 16px);
  }

  .forgot-password {
    font-size: clamp(12px, 0.729vw, 14px);
    letter-spacing: 0.7px;
    margin-bottom: clamp(20px, 2.222vh, 24px);
  }

  .btn-signin {
    height: clamp(32px, 3.333vh, 36px);
    font-size: clamp(12px, 0.729vw, 14px);
  }

  .signup-redirect {
    margin-top: auto;
    padding-top: clamp(24px, 2.963vh, 32px);
  }

  .signup-text,
  .register-link {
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
    width: 546px;
    min-height: 674px;
    padding: 36px 72px;
    border-radius: 24px;
  }

  .card-logo {
    width: 37px;
    height: 42px;
  }

  .card-brand-text {
    font-size: 18px;
  }

  .login-title {
    font-size: 48px;
  }

  .form-group {
    margin-bottom: 20px;
  }

  .form-group input {
    height: 48px;
    padding: 16px;
  }

  .forgot-password {
    font-size: 14px;
    margin-bottom: 24px;
  }

  .btn-signin {
    height: 36px;
    font-size: 14px;
  }

  .signup-redirect {
    padding-top: 32px;
  }

  .signup-text,
  .register-link {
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

  .login-title {
    font-size: 30px;
  }

  .form-group label {
    font-size: 12px;
  }

  .form-group input {
    height: 40px;
    font-size: 12px;
  }

  .forgot-password {
    font-size: 11px;
  }

  .btn-signin {
    height: 38px;
    font-size: 13px;
  }

  .signup-text,
  .register-link {
    font-size: 11px;
  }
}
</style>
