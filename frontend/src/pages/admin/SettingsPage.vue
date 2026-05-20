<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Settings</h1>
      <p class="page-subtitle">Manage academy settings and preferences</p>
    </div>
    <div class="page-content">
      <div class="settings-section">
        <h2>General</h2>
        <div class="settings-group">
          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Academy Name</span>
              <span class="setting-description">The name displayed across the platform</span>
            </div>
            <input type="text" value="Ryse Academy" class="setting-input" />
          </div>
          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Contact Email</span>
              <span class="setting-description">Primary contact email for the academy</span>
            </div>
            <input type="email" value="contact@ryseacademy.com" class="setting-input" />
          </div>
        </div>
      </div>

      <div class="settings-section">
        <h2>Notifications</h2>
        <div class="settings-group">
          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Email Notifications</span>
              <span class="setting-description">Receive email updates for new registrations</span>
            </div>
            <label class="toggle">
              <input type="checkbox" checked />
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="setting-item">
            <div class="setting-info">
              <span class="setting-label">Tutor Approval Alerts</span>
              <span class="setting-description">Get notified when new tutors register</span>
            </div>
            <label class="toggle">
              <input type="checkbox" checked />
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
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
  padding: 32px;
}

.settings-section {
  margin-bottom: 32px;
}

.settings-section:last-child {
  margin-bottom: 0;
}

.settings-section h2 {
  font-size: 16px;
  font-weight: 600;
  color: #000;
  margin: 0 0 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e4e4;
}

.settings-group {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
}

.setting-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.setting-label {
  font-size: 14px;
  font-weight: 500;
  color: #000;
}

.setting-description {
  font-size: 13px;
  color: #727272;
}

.setting-input {
  padding: 10px 14px;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  font-size: 14px;
  width: 280px;
}

.setting-input:focus {
  outline: none;
  border-color: #000;
}

/* Toggle Switch */
.toggle {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #e4e4e4;
  transition: 0.2s;
  border-radius: 24px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.2s;
  border-radius: 50%;
}

.toggle input:checked + .toggle-slider {
  background-color: #000;
}

.toggle input:checked + .toggle-slider:before {
  transform: translateX(20px);
}
</style>
