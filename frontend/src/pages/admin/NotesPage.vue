<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Notes</h1>
        <p class="page-subtitle">Create and manage notes</p>
      </div>
      <button class="btn-primary">+ Add Note</button>
    </div>
    <div class="page-content">
      <div class="empty-state">
        <svg class="empty-icon" viewBox="0 0 64 64" fill="none">
          <path d="M16 12C16 9.791 17.791 8 20 8H44C46.209 8 48 9.791 48 12V52C48 54.209 46.209 56 44 56H20C17.791 56 16 54.209 16 52V12Z" stroke="#afafaf" stroke-width="2"/>
          <path d="M24 20H40M24 32H40M24 44H32" stroke="#afafaf" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <h2>No notes yet</h2>
        <p>Create your first note to get started.</p>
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
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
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

.btn-primary {
  padding: 10px 20px;
  background: #000;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.btn-primary:hover {
  background: #333;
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
