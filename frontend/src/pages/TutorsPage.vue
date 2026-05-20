<template>
  <div class="team-page">
    <!-- Header -->
    <header class="header">
      <div
        class="logo-section"
        @click="navigateToLanding"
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

    <!-- Main Content -->
    <main class="main-content">
      <div class="glass-card">
        <!-- Card Header -->
        <div class="card-header">
          <h1 class="page-title">The Team Behind <span class="highlight">Ryse</span></h1>
          <p class="subtitle">Ryse Academy is founder-led and supported by a small, dedicated team.</p>
          <p class="tagline">We've been where you are. We know what it takes. And we're here to help you get there.</p>
        </div>

        <!-- Team Grid -->
        <div class="team-grid">
          <!-- Featured Member (Elton) - Left Side -->
          <div class="featured-member">
            <div class="member-image featured-image">
              <img :src="teamImages.elton" alt="Elton L." />
            </div>
            <div class="member-info">
              <h2>Elton L.</h2>
              <p class="role">FOUNDER & LEAD MENTOR</p>
              <div class="credentials">
                <p>99.70 ATAR</p>
                <p>North Sydney Boys High School</p>
                <p>B. Commerce (Finance) at UNSW</p>
                <p>PwC Financial Advisory</p>
              </div>
            </div>
          </div>

          <!-- Side Members - Right Side -->
          <div class="side-members">
            <!-- Tony W. -->
            <div class="team-member">
              <div class="member-info">
                <h3>Tony W.</h3>
                <p class="role">TECH & SYSTEMS OPERATIONS</p>
                <div class="credentials">
                  <p>B. Computer Science at UNSW</p>
                  <p>Westpac Technology Graduate for Consumer Engineering</p>
                </div>
              </div>
            </div>

            <!-- Issy H. -->
            <div class="team-member">
              <div class="member-info">
                <h3>Issy H.</h3>
                <p class="role">ADMINISTRATIVE OPERATIONS</p>
                <div class="credentials">
                  <p>B. Laws and B. Business (Marketing) at UTS</p>
                  <p>Paralegal</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

const navigateToLanding = () => {
  router.push('/')
}

// Team member images
const teamImages = {
  elton: '/team/elton.png'
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

/* ============================================
   BASE STYLES - Mobile First
   ============================================ */
.team-page {
  position: relative;
  width: 100%;
  min-height: 100vh;
  overflow-x: hidden;
  font-family: 'Inter', sans-serif;
}

/* Background Image */
.team-page::before {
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
.team-page::after {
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

.header-logo {
  width: 45px;
  height: 51px;
  object-fit: contain;
}

.header-brand {
  font-weight: 700;
  font-size: 24px;
  color: #82312d;
  letter-spacing: -1.2px;
}

/* ============================================
   MAIN CONTENT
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
   GLASS CARD
   ============================================ */
.glass-card {
  width: 100%;
  max-width: 900px;
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  border-radius: 20px;
  padding: 32px 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* Card Header */
.card-header {
  text-align: center;
  margin-bottom: 24px;
}

.page-title {
  font-weight: 700;
  font-size: 24px;
  color: #1a1a1a;
  margin: 0 0 8px;
  letter-spacing: -0.8px;
}

.page-title .highlight {
  color: #82312d;
}

.subtitle {
  font-size: 14px;
  color: #333;
  margin: 0 0 4px;
  font-weight: 500;
}

.tagline {
  font-size: 13px;
  color: #666;
  font-style: italic;
  margin: 0;
}

/* ============================================
   TEAM GRID
   ============================================ */
.team-grid {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

/* Featured Member */
.featured-member {
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: rgba(255, 255, 255, 0.35);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  border-radius: 12px;
  padding: 18px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: 
    0 4px 16px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.member-image {
  border-radius: 12px;
  overflow: hidden;
  background: linear-gradient(135deg, #e8e8e8 0%, #d0d0d0 100%);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.member-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.featured-image {
  width: 100%;
  aspect-ratio: 3/4;
  max-width: 160px;
  margin: 0 auto;
}

.member-info {
  text-align: center;
}

.member-info h2 {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 6px 0;
  letter-spacing: -0.3px;
}

.member-info h3 {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 6px 0;
  letter-spacing: -0.2px;
}

.role {
  font-size: 11px;
  font-weight: 600;
  color: #82312d;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin: 0 0 12px 0;
}

.credentials {
  margin-top: 0;
}

.credentials p {
  font-size: 13px;
  color: #4a4a4a;
  margin: 0 0 4px 0;
  line-height: 1.5;
}

.credentials p:last-child {
  margin-bottom: 0;
}

/* Side Members */
.side-members {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.team-member {
  display: flex;
  flex-direction: column;
  padding: 18px;
  background: rgba(255, 255, 255, 0.35);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: 
    0 4px 16px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.team-member:hover {
  transform: translateY(-2px);
  box-shadow: 
    0 8px 24px rgba(0, 0, 0, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.7);
  background: rgba(255, 255, 255, 0.42);
}

.featured-member:hover {
  transform: translateY(-2px);
  box-shadow: 
    0 8px 24px rgba(0, 0, 0, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.7);
  background: rgba(255, 255, 255, 0.42);
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.team-member .member-info {
  text-align: left;
}

.team-member .member-info h3 {
  margin-bottom: 8px;
}

.team-member .role {
  margin-bottom: 12px;
}

.team-member .credentials p {
  font-size: 13px;
  margin-bottom: 4px;
}

/* ============================================
   TABLET (600px+)
   ============================================ */
@media (min-width: 600px) {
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
    padding: 36px 28px;
    border-radius: 20px;
  }

  .page-title {
    font-size: 28px;
  }

  .subtitle {
    font-size: 16px;
  }

  .team-grid {
    flex-direction: row;
    gap: 20px;
    align-items: flex-start;
  }

  .featured-member {
    flex: 1;
    max-width: none;
  }

  .featured-image {
    max-width: 180px;
  }

  .side-members {
    flex: 1;
    gap: 20px;
  }
}

/* ============================================
   DESKTOP (900px+)
   ============================================ */
@media (min-width: 900px) {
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
    max-width: 900px;
    padding: 40px 36px;
  }

  .page-title {
    font-size: 32px;
    margin-bottom: 12px;
  }

  .subtitle {
    font-size: 15px;
  }

  .tagline {
    font-size: 14px;
  }

  .team-grid {
    flex-direction: row;
    gap: 40px;
    align-items: flex-start;
  }

  .featured-member {
    flex: 1;
    max-width: none;
    padding: 20px;
  }

  .featured-image {
    width: 100%;
    aspect-ratio: 3/4;
    max-width: 180px;
    margin: 0 auto;
  }

  .member-info h2 {
    font-size: 18px;
  }

  .side-members {
    flex: 1;
    gap: 20px;
    justify-content: flex-start;
  }

  .team-member {
    padding: 20px;
  }

  .team-member .member-info h3 {
    font-size: 18px;
  }

  .team-member .role {
    font-size: 12px;
  }
}

/* ============================================
   LARGE DESKTOP (1024px+)
   ============================================ */
@media (min-width: 1024px) {
  .header {
    position: absolute;
    top: 0;
    left: 0;
    padding: 0;
    padding-top: 6.389vh;
    padding-left: 5.625vw;
  }

  .header-logo {
    width: clamp(60px, 4.0625vw, 78px);
    height: clamp(68px, 8.241vh, 89px);
  }

  .header-brand {
    font-size: clamp(28px, 2.083vw, 40px);
    letter-spacing: -2px;
  }

  .main-content {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 120px 48px 60px;
  }
}

/* ============================================
   SMALL MOBILE (< 400px)
   ============================================ */
@media (max-width: 400px) {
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

  .page-title {
    font-size: 24px;
  }

  .subtitle {
    font-size: 14px;
  }

  .tagline {
    font-size: 13px;
  }

  .member-info h2 {
    font-size: 20px;
  }

  .member-info h3 {
    font-size: 16px;
  }

  .small-image {
    width: 70px;
    height: 70px;
  }

  .team-member .credentials p {
    font-size: 12px;
  }
}
</style>
