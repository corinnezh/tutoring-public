<template>
  <div class="settings-page">
    <!-- Page Header -->
    <div class="page-header">
      <h1 class="page-title">Settings</h1>
      <p class="page-subtitle">Manage your account preferences</p>
    </div>

    <!-- Settings Content -->
    <div class="settings-content">
      <div class="settings-card">
        <div class="card-header">
          <h3 class="card-title">Profile Settings</h3>
        </div>
        <div class="card-body">
          <p class="placeholder-text">Profile settings will appear here.</p>
        </div>
      </div>

      <div class="settings-card">
        <div class="card-header">
          <h3 class="card-title">Notification Preferences</h3>
        </div>
        <div class="card-body">
          <p class="placeholder-text">Notification preferences will appear here.</p>
        </div>
      </div>

      <div class="settings-card">
        <div class="card-header">
          <h3 class="card-title">Account Settings</h3>
        </div>
        <div class="card-body">
          <p class="placeholder-text">Account settings will appear here.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Settings page content only - layout is provided by TutorLayout
</script>

<style scoped>
.settings-page {
  padding: 32px 0;
  max-width: 700px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* Page Header */
.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 36px;
  font-weight: 600;
  color: #37352f;
  letter-spacing: -1.8px;
  margin: 0 0 4px 0;
  line-height: 1.2;
}

.page-subtitle {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.5);
  margin: 0;
}

/* Settings Content */
.settings-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.settings-card {
  background: #ffffff;
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  padding: 16px 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.card-title {
  font-size: 14px;
  font-weight: 600;
  color: #37352f;
  margin: 0;
}

.card-body {
  padding: 24px 20px;
}

.placeholder-text {
  color: rgba(0, 0, 0, 0.4);
  font-size: 14px;
  margin: 0;
  text-align: center;
}

/* Responsive */
@media (max-width: 768px) {
  .settings-page {
    padding: 20px 0;
  }

  .page-title {
    font-size: 28px;
  }
}
</style>
