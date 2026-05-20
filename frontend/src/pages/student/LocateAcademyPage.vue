<template>
  <div class="locate-page">
    <div class="page-header">
      <h1>Locate Ryse Academy</h1>
      <p class="subtitle">Find us at our Bankstown location</p>
    </div>
    
    <div class="page-content">
      <div class="location-container">
        <!-- Address Card -->
        <div class="address-card">
          <div class="address-header">
            <svg class="location-icon" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z" fill="currentColor"/>
            </svg>
            <h2>Our Address</h2>
          </div>
          <div class="address-details">
            <p class="address-line">Suite 3</p>
            <p class="address-line">16 Greenfield Parade</p>
            <p class="address-line">Bankstown NSW 2200</p>
            <p class="address-note">Next door to The Alley</p>
            <div class="phone-section">
              <svg class="phone-icon" viewBox="0 0 24 24" fill="none">
                <path d="M22 16.92V19.92C22.0011 20.1985 21.9441 20.4742 21.8325 20.7292C21.7209 20.9841 21.5573 21.2126 21.3528 21.3992C21.1482 21.5859 20.9071 21.7262 20.6446 21.8116C20.3821 21.897 20.1045 21.9256 19.83 21.895C16.7428 21.5356 13.787 20.5304 11.19 18.96C8.77382 17.4937 6.72533 15.4379 5.26 12.96C3.65364 10.2333 2.71177 7.18799 2.505 4.06C2.47431 3.78496 2.50486 3.50639 2.59441 3.2439C2.68396 2.9814 2.83009 2.74175 3.022 2.54C3.214 2.33824 3.44743 2.17905 3.706 2.073C3.96457 1.96695 4.24219 1.91651 4.522 1.925H7.552C8.11968 1.92381 8.66372 2.15462 9.06278 2.56859C9.46184 2.98256 9.68447 3.54599 9.682 4.13C9.682 5.24 9.842 6.33 10.152 7.37C10.3064 7.87393 10.3342 8.41158 10.2325 8.93054C10.1308 9.4495 9.90307 9.93314 9.572 10.34L8.092 11.82C9.51437 14.4125 11.5875 16.4856 14.18 17.908L15.66 16.428C16.0669 16.0971 16.5505 15.8695 17.0694 15.7679C17.5884 15.6663 18.126 15.6942 18.63 15.848C19.69 16.158 20.78 16.318 21.89 16.318C22.4741 16.3155 23.0376 16.5382 23.4516 16.9372C23.8656 17.3363 24.0964 17.8804 24.095 18.448L22.075 18.448H22.095Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <a href="tel:0481175204" class="phone-link">0481 175 204</a>
            </div>
          </div>
          <a 
            href="https://www.google.com/maps/place/Ryse+Academy/@-33.9197497,151.0326771,17z/data=!4m15!1m8!3m7!1s0x6b12bc1b75bd9f8b:0xc7d7a51e9e0f5c0f!2sUnit+3%2F16+Greenfield+Parade,+Bankstown+NSW+2200!3b1!8m2!3d-33.9197497!4d151.0326771!16s%2Fg%2F11srlgkc1z!3m5!1s0x6b12bd3d916e69b9:0x6ec762cb41fc9fde!8m2!3d-33.9197497!4d151.0326771!16s%2Fg%2F11yt862tzb?entry=ttu&g_ep=EgoyMDI2MDEyMS4wIKXMDSoKLDEwMDc5MjA3MUgBUAM%3D" 
            target="_blank" 
            rel="noopener noreferrer"
            class="map-link"
          >
            <svg class="map-icon" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z" stroke="currentColor" stroke-width="1.5" fill="none"/>
            </svg>
            Open in Google Maps
          </a>
        </div>

        <!-- Building Image -->
        <div class="image-card">
          <h2>Building Entrance</h2>
          <div class="image-container">
            <img
              src="/location/Building.png"
              alt="Ryse Academy building entrance at Suite 3, 16 Greenfield Parade, Bankstown"
              class="building-image"
              @error="handleImageError"
              @load="handleImageLoad"
            />
            <div v-if="imageError" class="image-placeholder">
              <svg class="placeholder-icon" viewBox="0 0 24 24" fill="none">
                <path d="M4 16L8.586 11.414C9.367 10.633 10.633 10.633 11.414 11.414L16 16M14 14L15.586 12.414C16.367 11.633 17.633 11.633 18.414 12.414L22 16M2 20H22M3 4H21C21.5523 4 22 4.44772 22 5V15C22 15.5523 21.5523 16 21 16H3C2.44772 16 2 15.5523 2 15V5C2 4.44772 2.44772 4 3 4Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <p>Building image coming soon</p>
              <p class="placeholder-note">Add your building image to /public/location/Building.png</p>
            </div>
          </div>
          <p class="image-caption">Look for Suite 3 on Level 1 - next door to The Alley</p>
        </div>
      </div>

      <!-- Directions Section -->
      <div class="directions-section">
        <h2>How to Find Us</h2>
        <div class="directions-grid">
          <div class="direction-item">
            <div class="direction-number">1</div>
            <div class="direction-content">
              <h3>Look for Level 1, Suite 3</h3>
              <p>When you arrive at 16 Greenfield Parade, look for the building entrance. You'll see signs indicating "LEVEL 1" and "SUITE 3" on the glass door.</p>
            </div>
          </div>
          <div class="direction-item">
            <div class="direction-number">2</div>
            <div class="direction-content">
              <h3>Next to The Alley</h3>
              <p>Our location is right next door to The Alley, making it easy to find. Look for the distinctive building entrance with multiple suite signs.</p>
            </div>
          </div>
          <div class="direction-item">
            <div class="direction-number">3</div>
            <div class="direction-content">
              <h3>Need Help?</h3>
              <p>If you need assistance, call us at <a href="tel:0481175204" class="phone-link">0481 175 204</a>.</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Map Embed -->
      <div class="map-section">
        <h2>Interactive Map</h2>
        <div class="map-container">
          <iframe
            src="https://www.google.com/maps?q=-33.9197497,151.0326771&output=embed"
            width="100%"
            height="450"
            style="border:0; border-radius: 8px;"
            allowfullscreen
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            title="Ryse Academy Location Map"
          ></iframe>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const imageError = ref(false)

const handleImageError = () => {
  imageError.value = true
}

const handleImageLoad = () => {
  imageError.value = false
}
</script>

<style scoped>
.locate-page {
  padding: 32px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 32px;
}

.page-header h1 {
  font-size: 32px;
  font-weight: 600;
  color: #37352f;
  margin: 0 0 8px 0;
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
}

.subtitle {
  font-size: 16px;
  color: #6b6b6b;
  margin: 0;
}

.page-content {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.location-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.address-card,
.image-card {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.address-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.location-icon {
  width: 24px;
  height: 24px;
  color: #82312d;
}

.address-header h2,
.image-card h2 {
  font-size: 20px;
  font-weight: 600;
  color: #37352f;
  margin: 0;
}

.address-details {
  margin-bottom: 20px;
}

.address-line {
  font-size: 16px;
  color: #37352f;
  margin: 8px 0;
  line-height: 1.5;
}

.address-note {
  font-size: 14px;
  color: #6b6b6b;
  margin-top: 12px;
  font-style: italic;
}

.phone-section {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e5e5e5;
}

.phone-icon {
  width: 20px;
  height: 20px;
  color: #82312d;
  flex-shrink: 0;
}

.phone-link {
  color: #82312d;
  text-decoration: none;
  font-size: 16px;
  font-weight: 500;
  transition: color 0.2s;
}

.phone-link:hover {
  color: #6b2825;
  text-decoration: underline;
}

.map-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #82312d;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  padding: 8px 16px;
  border: 1px solid #82312d;
  border-radius: 6px;
  transition: all 0.2s;
}

.map-link:hover {
  background: #82312d;
  color: #fff;
}

.map-icon {
  width: 18px;
  height: 18px;
}

.image-container {
  width: 100%;
  margin: 16px 0;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f5f5;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.building-image {
  width: 100%;
  height: auto;
  display: block;
  object-fit: cover;
}

.image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: #9b9b9b;
}

.placeholder-icon {
  width: 64px;
  height: 64px;
  margin-bottom: 16px;
}

.image-placeholder p {
  margin: 0;
  font-size: 14px;
}

.placeholder-note {
  margin-top: 8px !important;
  font-size: 12px !important;
  color: #9b9b9b;
  opacity: 0.7;
}

.image-caption {
  font-size: 14px;
  color: #6b6b6b;
  margin: 0;
  text-align: center;
}

.directions-section {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.directions-section h2 {
  font-size: 20px;
  font-weight: 600;
  color: #37352f;
  margin: 0 0 24px 0;
}

.directions-grid {
  display: grid;
  gap: 20px;
}

.direction-item {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.direction-number {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #82312d;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 16px;
}

.direction-content h3 {
  font-size: 16px;
  font-weight: 600;
  color: #37352f;
  margin: 0 0 8px 0;
}

.direction-content p {
  font-size: 14px;
  color: #6b6b6b;
  margin: 0;
  line-height: 1.6;
}

.direction-content .phone-link {
  color: #82312d;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s;
}

.direction-content .phone-link:hover {
  color: #6b2825;
  text-decoration: underline;
}

.map-section {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.map-section h2 {
  font-size: 20px;
  font-weight: 600;
  color: #37352f;
  margin: 0 0 20px 0;
}

.map-container {
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
}

@media (max-width: 768px) {
  .locate-page {
    padding: 16px;
  }

  .location-container {
    grid-template-columns: 1fr;
  }

  .page-header h1 {
    font-size: 24px;
  }
}
</style>
