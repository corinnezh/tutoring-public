<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Integrations</h1>
        <p class="page-subtitle">Connect third-party tools to enhance your workflow</p>
      </div>
    </div>
    <div class="page-content">
      <div class="empty-state">
        <svg class="empty-icon" viewBox="0 0 64 64" fill="none">
          <path d="M28 16H20C17.791 16 16 17.791 16 20V28M28 16V8M28 16H36M36 16H44C46.209 16 48 17.791 48 20V28M36 16V8M48 28H56M48 28V36M48 36H56M48 36V44C48 46.209 46.209 48 44 48H36M36 48V56M36 48H28M28 48H20C17.791 48 16 46.209 16 44V36M28 48V56M16 36H8M16 36V28M16 28H8" stroke="#afafaf" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <h2>No integrations yet</h2>
        <p>Connect third-party services to enhance your workflow.</p>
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
