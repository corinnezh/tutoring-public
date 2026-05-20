<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Notifications</h1>
      <p class="page-subtitle">View and manage notifications</p>
    </div>
    <div class="page-content">
      <div class="empty-state">
        <svg class="empty-icon" viewBox="0 0 64 64" fill="none">
          <path d="M32 8C23.163 8 16 15.163 16 24V35.172L11.172 40C10.421 40.751 10 41.766 10 42.828V46C10 48.209 11.791 50 14 50H50C52.209 50 54 48.209 54 46V42.828C54 41.766 53.579 40.751 52.828 40L48 35.172V24C48 15.163 40.837 8 32 8Z" stroke="#afafaf" stroke-width="2"/>
          <path d="M26 50V52C26 55.314 28.686 58 32 58C35.314 58 38 55.314 38 52V50" stroke="#afafaf" stroke-width="2"/>
        </svg>
        <h2>No notifications yet</h2>
        <p>When you have new notifications, they will appear here.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.page-container {
  max-width: 1400px;
  padding: 24px 32px;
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

.page-content {
  background: white;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  padding: 40px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  width: 64px;
  height: 64px;
  margin-bottom: 24px;
}

.empty-state h2 {
  font-size: 18px;
  font-weight: 500;
  color: #000;
  margin: 0 0 8px;
}

.empty-state p {
  font-size: 14px;
  color: #727272;
  margin: 0;
}
</style>
