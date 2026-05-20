<template>
  <div class="student-page">
    <aside class="sidebar">
      <div class="sidebar-logo">
        <img src="/logo.png" alt="Ryse Logo" class="logo-img" />
        <span class="logo-text">Ryse Academy</span>
      </div>
      <nav class="sidebar-nav">
        <div class="nav-main">
          <router-link to="/student/class-selection" class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M9.02 2.84L3.63 7.04C2.73 7.74 2 9.23 2 10.36V17.77C2 20.09 3.89 21.99 6.21 21.99H17.79C20.11 21.99 22 20.09 22 17.78V10.5C22 9.29 21.19 7.74 20.2 7.05L14.02 2.72C12.62 1.74 10.37 1.79 9.02 2.84Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12 17.99V14.99" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Home</span>
          </router-link>
          <router-link to="/student/classes" class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M20.59 22C20.59 18.13 16.74 15 12 15C7.26 15 3.41 18.13 3.41 22" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Classes</span>
          </router-link>
          <router-link to="/student/grades" class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M12 15L8.5 17L9.5 13L6.5 10.5L10.5 10L12 6.5L13.5 10L17.5 10.5L14.5 13L15.5 17L12 15Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" stroke-width="1.5"/>
            </svg>
            <span>Grades</span>
          </router-link>
          <router-link to="/student/homework" class="nav-item active">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M22 10V15C22 20 20 22 15 22H9C4 22 2 20 2 15V9C2 4 4 2 9 2H14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M22 10H18C15 10 14 9 14 6V2L22 10Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M7 13H13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M7 17H11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Homework</span>
          </router-link>
        </div>
        <div class="nav-bottom">
          <router-link to="/student/join-class" class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76716 9.23858 12 12 12Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M3.41 22C3.41 18.13 7.26 15 12 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M18.5 15V21" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M21.5 18H15.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Join class</span>
          </router-link>
          <router-link to="/student/settings" class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M2 12.88V11.12C2 10.08 2.85 9.22 3.9 9.22C5.71 9.22 6.45 7.94 5.54 6.37C5.02 5.47 5.33 4.3 6.24 3.78L7.97 2.79C8.76 2.32 9.78 2.6 10.25 3.39L10.36 3.58C11.26 5.15 12.74 5.15 13.65 3.58L13.76 3.39C14.23 2.6 15.25 2.32 16.04 2.79L17.77 3.78C18.68 4.3 18.99 5.47 18.47 6.37C17.56 7.94 18.3 9.22 20.11 9.22C21.15 9.22 22.01 10.07 22.01 11.12V12.88C22.01 13.92 21.16 14.78 20.11 14.78C18.3 14.78 17.56 16.06 18.47 17.63C18.99 18.54 18.68 19.7 17.77 20.22L16.04 21.21C15.25 21.68 14.23 21.4 13.76 20.61L13.65 20.42C12.75 18.85 11.27 18.85 10.36 20.42L10.25 20.61C9.78 21.4 8.76 21.68 7.97 21.21L6.24 20.22C5.33 19.7 5.02 18.53 5.54 17.63C6.45 16.06 5.71 14.78 3.9 14.78C2.85 14.78 2 13.92 2 12.88Z" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Settings</span>
          </router-link>
          <button class="nav-item logout-btn" @click="handleLogout">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M8.9 7.56C9.21 3.96 11.06 2.49 15.11 2.49H15.24C19.71 2.49 21.5 4.28 21.5 8.75V15.27C21.5 19.74 19.71 21.53 15.24 21.53H15.11C11.09 21.53 9.24 20.08 8.91 16.54" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M15 12H3.62" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M5.85 8.65L2.5 12L5.85 15.35" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Log out</span>
          </button>
        </div>
      </nav>
      <div class="active-indicator" style="top: 244px;"></div>
    </aside>

    <div class="main-content">
      <div class="page-header">
        <h1 class="page-title">Homework</h1>
        <p class="page-subtitle">View and manage your assignments</p>
      </div>

      <div class="content-placeholder">
        <p>Your homework assignments will appear here.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { authApi } from '@/api/auth'

const router = useRouter()

const handleLogout = () => {
  authApi.logout()
  router.push('/login')
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

.student-page {
  display: flex;
  min-height: 100vh;
  background: rgba(131, 50, 46, 0.05);
  font-family: 'Poppins', sans-serif;
}

.sidebar {
  width: 280px;
  background: rgba(131, 50, 46, 0.75);
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  z-index: 100;
  display: flex;
  flex-direction: column;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 25px 46px;
}

.logo-img {
  width: 32px;
  height: 32px;
  object-fit: contain;
}

.logo-text {
  font-size: 16px;
  font-weight: 700;
  color: white;
}

.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-top: 20px;
}

.nav-main, .nav-bottom {
  display: flex;
  flex-direction: column;
}

.nav-bottom {
  padding-bottom: 20px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 16px;
  margin-left: 46px;
  color: white;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.15s ease;
  border: none;
  background: none;
  width: calc(100% - 62px);
  text-align: left;
}

.nav-item:hover {
  opacity: 0.8;
}

.nav-item.active {
  opacity: 1;
}

.nav-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}

.logout-btn {
  color: rgba(255, 255, 255, 0.7);
}

.logout-btn:hover {
  color: white;
}

.active-indicator {
  position: absolute;
  left: 0;
  width: 4px;
  height: 40px;
  background: #727272;
  border-radius: 0 16px 16px 0;
}

.main-content {
  flex: 1;
  margin-left: 280px;
  padding: 67px 32px 32px 64px;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 40px;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  color: #000;
  letter-spacing: -1.8px;
  margin: 0;
}

.page-subtitle {
  font-size: 15px;
  font-weight: 500;
  color: #727272;
  margin: 8px 0 0 3px;
}

.content-placeholder {
  background: white;
  border-radius: 15px;
  padding: 48px;
  text-align: center;
  color: #727272;
}
</style>
