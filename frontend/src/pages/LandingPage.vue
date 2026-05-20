<template>
  <div class="landing-page">

    <!-- Header -->
    <header class="header">
      <div class="logo-section" @click="navigateToLanding" role="button" tabindex="0" @keyup.enter="navigateToLanding">
        <img
          src="/logo.png"
          alt="Ryse Logo"
          class="logo"
        />
        <span class="brand-name">Ryse Academy</span>
      </div>
      <button class="btn-signin" @click="navigateToLogin">Sign in</button>
    </header>

    <!-- Main Content -->
    <main class="main-content">
      <!-- Group 6: White Card Container -->
      <div class="group-6-card">
        <!-- Headline -->
        <h1 class="headline">
          <span class="headline-joining">Joining </span><span class="headline-highlight">Ryse Academy?</span>
        </h1>

        <!-- Description -->
        <div class="description">
          <p>Learn from Physics and Chemistry Specialists (Y11-12). We hold only small classes to maximise every students learning.</p>
          <p class="spacer">&nbsp;</p>
          <p>Ryse Academy focuses on the 3 core principals: <strong>Grades, Grit and Guidance.</strong></p>
        </div>

        <!-- CTA Section -->
        <div class="cta-section">
          <button class="btn-onboarding" @click="navigateToSignup">
            {{ isLoggedIn ? 'Go to Dashboard' : 'Start Onboarding' }}
          </button>
          <p class="learn-more">
            <span>Confused? </span><a class="learn-more-link" @click="navigateToBrowse">Learn More</a>
          </p>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { authApi } from '@/api/auth'
import { onMounted, ref } from 'vue'

const router = useRouter()
const isLoggedIn = ref(false)

onMounted(() => {
  isLoggedIn.value = authApi.isAuthenticated()
})

const navigateToLogin = () => {
  router.push('/login')
}

const navigateToSignup = () => {
  // If already logged in, go to dashboard
  if (isLoggedIn.value) {
    router.push('/dashboard')
  } else {
    router.push('/signup')
  }
}

const navigateToBrowse = () => {
  router.push('/tutors')
}

const navigateToLanding = () => {
  router.push('/')
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap');

/* ============================================
   BASE / MOBILE FIRST STYLES
   ============================================ */
.landing-page {
  position: relative;
  width: 100%;
  min-height: 100vh;
  overflow-x: hidden;
  font-family: 'Inter', sans-serif;
}

/* Background Image */
.landing-page::before {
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
.landing-page::after {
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
   HEADER
   ============================================ */
.header {
  position: relative;
  z-index: 10;
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.logo {
  width: 45px;
  height: 51px;
  object-fit: contain;
}

.brand-name {
  font-weight: 700;
  font-size: 24px;
  color: #82312d;
  letter-spacing: -1.2px;
}

.btn-signin {
  background: #82312d;
  border: none;
  border-radius: 22px;
  padding: 10px 24px;
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  font-size: 14px;
  color: white;
  cursor: pointer;
  transition: background-color 0.2s, transform 0.2s;
}

.btn-signin:hover {
  background: #6b2825;
  transform: scale(1.02);
}

/* ============================================
   MAIN CONTENT
   ============================================ */
.main-content {
  position: relative;
  z-index: 10;
  display: flex;
  justify-content: center;
  padding: 20px 20px 40px;
}

/* ============================================
   GROUP 6: WHITE CARD CONTAINER
   This container stays together at all sizes
   ============================================ */
.group-6-card {
  background: white;
  border-radius: 20px;
  padding: 32px 28px;
  width: 100%;
  max-width: 380px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
}

/* Headline */
.headline {
  font-size: 28px;
  letter-spacing: -1.2px;
  line-height: 1.15;
  margin: 0 0 20px;
}

.headline-joining {
  font-weight: 500;
  color: #000;
}

.headline-highlight {
  font-weight: 700;
  color: #893935;
}

/* Description */
.description {
  margin-bottom: 28px;
}

.description p {
  font-weight: 400;
  font-size: 14px;
  color: #333;
  letter-spacing: -0.3px;
  line-height: 1.55;
  margin: 0;
}

.description .spacer {
  height: 8px;
}

.description strong {
  font-weight: 700;
}

/* CTA Section */
.cta-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.btn-onboarding {
  background: #82312d;
  border: none;
  border-radius: 30px;
  padding: 14px 40px;
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  font-size: 16px;
  color: white;
  letter-spacing: -0.5px;
  cursor: pointer;
  transition: background-color 0.2s, transform 0.2s;
  width: 100%;
  max-width: 240px;
}

.btn-onboarding:hover {
  background: #6b2825;
  transform: scale(1.02);
}

.learn-more {
  font-weight: 700;
  font-size: 11px;
  color: #bfbfbf;
  letter-spacing: -0.3px;
  margin: 0;
}

.learn-more-link {
  color: #bfbfbf;
  text-decoration: underline;
  cursor: pointer;
  transition: color 0.2s;
}

.learn-more-link:hover {
  color: #82312d;
}

/* ============================================
   SMALL MOBILE (< 360px)
   ============================================ */
@media (max-width: 360px) {
  .header {
    padding: 16px 16px;
  }

  .logo {
    width: 36px;
    height: 41px;
  }

  .brand-name {
    font-size: 20px;
  }

  .btn-signin {
    padding: 8px 18px;
    font-size: 13px;
  }

  .main-content {
    padding: 16px 12px 32px;
  }

  .group-6-card {
    padding: 24px 20px;
    border-radius: 16px;
  }

  .headline {
    font-size: 24px;
    margin-bottom: 16px;
  }

  .description p {
    font-size: 13px;
  }

  .description {
    margin-bottom: 24px;
  }

  .btn-onboarding {
    padding: 12px 32px;
    font-size: 15px;
  }

  .learn-more {
    font-size: 10px;
  }
}

/* ============================================
   TABLET (480px - 768px)
   ============================================ */
@media (min-width: 480px) {
  .header {
    padding: 24px 32px;
  }

  .logo {
    width: 50px;
    height: 57px;
  }

  .brand-name {
    font-size: 28px;
  }

  .btn-signin {
    padding: 12px 28px;
    font-size: 16px;
    border-radius: 25px;
  }

  .main-content {
    padding: 32px 32px 60px;
  }

  .group-6-card {
    padding: 40px 36px;
    max-width: 420px;
    border-radius: 24px;
  }

  .headline {
    font-size: 32px;
    margin-bottom: 24px;
  }

  .description p {
    font-size: 16px;
  }

  .description {
    margin-bottom: 32px;
  }

  .btn-onboarding {
    padding: 16px 48px;
    font-size: 18px;
    max-width: 260px;
  }

  .learn-more {
    font-size: 12px;
  }
}

/* ============================================
   TABLET LANDSCAPE / SMALL DESKTOP (768px - 1024px)
   ============================================ */
@media (min-width: 768px) {
  .header {
    padding: 32px 48px;
  }

  .logo {
    width: 60px;
    height: 68px;
  }

  .brand-name {
    font-size: 32px;
    letter-spacing: -1.5px;
  }

  .btn-signin {
    padding: 14px 32px;
    font-size: 18px;
  }

  .main-content {
    padding: 48px 48px 80px;
  }

  .group-6-card {
    padding: 48px 44px;
    max-width: 480px;
    border-radius: 28px;
  }

  .headline {
    font-size: 38px;
    letter-spacing: -1.8px;
    margin-bottom: 28px;
  }

  .description p {
    font-size: 18px;
    line-height: 1.6;
  }

  .description {
    margin-bottom: 36px;
  }

  .btn-onboarding {
    padding: 18px 56px;
    font-size: 20px;
    max-width: 280px;
    border-radius: 35px;
  }

  .learn-more {
    font-size: 13px;
  }
}

/* ============================================
   DESKTOP (1024px+) - Figma Layout
   ============================================ */
@media (min-width: 1024px) {
  .landing-page {
    height: 100vh;
    overflow: hidden;
  }

  .background-image {
    position: absolute;
  }

  /* Header - absolute positioning like Figma */
  .header {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    padding: 0;
    background: transparent;
  }

  .logo-section {
    position: absolute;
    left: 5.677%;
    top: 69px;
    gap: 4px;
  }

  .logo {
    width: 78px;
    height: 89px;
  }

  .brand-name {
    font-size: clamp(30px, 2.083vw, 40px);
    letter-spacing: -2px;
  }

  .btn-signin {
    position: absolute;
    right: 4.844%;
    top: 87px;
    width: clamp(130px, 8.594vw, 165px);
    height: clamp(48px, 5.463vh, 59px);
    padding: 0;
    font-size: clamp(16px, 1.042vw, 20px);
    border-radius: clamp(20px, 1.302vw, 25px);
  }

  /* Main Content - positioned below header */
  .main-content {
    position: absolute;
    left: 5.677%;
    top: 220px;
    padding: 0;
    justify-content: flex-start;
  }

  /* Group 6 Card - scales with viewport */
  .group-6-card {
    padding: clamp(36px, 3vw, 52px) clamp(32px, 2.5vw, 44px);
    max-width: clamp(360px, 26vw, 500px);
    border-radius: clamp(20px, 1.5vw, 32px);
    box-shadow: 0 8px 40px rgba(0, 0, 0, 0.1);
  }

  .headline {
    font-size: clamp(30px, 2.3vw, 44px);
    letter-spacing: clamp(-1.2px, -0.12vw, -2px);
    margin-bottom: clamp(20px, 1.8vw, 32px);
  }

  .description p {
    font-size: clamp(14px, 1.05vw, 20px);
    line-height: 1.55;
  }

  .description .spacer {
    height: clamp(6px, 0.5vw, 12px);
  }

  .description {
    margin-bottom: clamp(24px, 2vw, 40px);
  }

  .btn-onboarding {
    padding: clamp(14px, 1.1vw, 20px) clamp(36px, 2.8vw, 56px);
    font-size: clamp(16px, 1.15vw, 22px);
    border-radius: clamp(28px, 2vw, 40px);
    max-width: none;
    width: auto;
  }

  .cta-section {
    gap: clamp(10px, 0.8vw, 16px);
  }

  .learn-more {
    font-size: clamp(10px, 0.68vw, 13px);
  }
}

/* ============================================
   LARGE DESKTOP (1440px+)
   ============================================ */
@media (min-width: 1440px) {
  .logo-section {
    top: calc(69 * 100vh / 1080);
  }

  .btn-signin {
    top: calc(87 * 100vh / 1080);
  }
}

/* ============================================
   EXTRA LARGE DESKTOP (1920px+)
   ============================================ */
@media (min-width: 1920px) {
  .group-6-card {
    padding: 52px 44px;
    max-width: 500px;
    border-radius: 32px;
  }

  .headline {
    font-size: 44px;
    margin-bottom: 32px;
  }

  .description p {
    font-size: 20px;
  }

  .description {
    margin-bottom: 40px;
  }

  .btn-onboarding {
    padding: 20px 56px;
    font-size: 22px;
  }

  .learn-more {
    font-size: 13px;
  }
}
</style>
