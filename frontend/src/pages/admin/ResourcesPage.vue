<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Resources</h1>
      <p class="page-subtitle">Manage learning resources and materials</p>
    </div>
    <div class="page-actions">
      <div class="search-filter">
        <div class="search-input-wrapper">
          <svg class="search-icon" viewBox="0 0 20 20" fill="none">
            <circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.5"/>
            <path d="M14 14L18 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <input type="text" v-model="searchQuery" placeholder="Search resources..." class="search-input" />
        </div>
        <select v-model="categoryFilter" class="category-select">
          <option value="">All Categories</option>
          <option value="documents">Documents</option>
          <option value="worksheets">Worksheets</option>
          <option value="videos">Videos</option>
          <option value="links">Links</option>
        </select>
      </div>
      <button class="btn-primary">+ Upload Resource</button>
    </div>

    <div v-if="filteredResources.length === 0" class="empty-state">
      <svg class="empty-icon" viewBox="0 0 64 64" fill="none">
        <path d="M8 16C8 12.6863 10.6863 10 14 10H34L44 20V48C44 51.3137 41.3137 54 38 54H14C10.6863 54 8 51.3137 8 48V16Z" stroke="#afafaf" stroke-width="2"/>
        <path d="M34 10V20H44" stroke="#afafaf" stroke-width="2"/>
        <path d="M16 30H32M16 38H28" stroke="#afafaf" stroke-width="2" stroke-linecap="round"/>
        <circle cx="48" cy="48" r="12" stroke="#afafaf" stroke-width="2"/>
        <path d="M48 44V52M44 48H52" stroke="#afafaf" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <h2>No resources yet</h2>
      <p v-if="searchQuery">No resources match "{{ searchQuery }}"</p>
      <p v-else>Upload your first resource to get started.</p>
      <button class="btn-primary mt-16">+ Upload First Resource</button>
    </div>

    <div v-else class="resources-grid">
      <div v-for="resource in filteredResources" :key="resource.id" class="resource-card">
        <div class="resource-icon" :class="resource.type">
          <svg v-if="resource.type === 'document'" viewBox="0 0 24 24" fill="none">
            <path d="M6 4C6 2.89543 6.89543 2 8 2H14L20 8V20C20 21.1046 19.1046 22 18 22H8C6.89543 22 6 21.1046 6 20V4Z" stroke="currentColor" stroke-width="1.5"/>
            <path d="M14 2V8H20" stroke="currentColor" stroke-width="1.5"/>
          </svg>
          <svg v-else-if="resource.type === 'worksheet'" viewBox="0 0 24 24" fill="none">
            <path d="M4 4C4 2.89543 4.89543 2 6 2H18C19.1046 2 20 2.89543 20 4V20C20 21.1046 19.1046 22 18 22H6C4.89543 22 4 21.1046 4 20V4Z" stroke="currentColor" stroke-width="1.5"/>
            <path d="M8 8H16M8 12H16M8 16H12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <svg v-else-if="resource.type === 'video'" viewBox="0 0 24 24" fill="none">
            <rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/>
            <path d="M10 9L15 12L10 15V9Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none">
            <path d="M10 6H14C15.1046 6 16 6.89543 16 8V16C16 17.1046 15.1046 18 14 18H10C8.89543 18 8 17.1046 8 16V8C8 6.89543 8.89543 6 10 6Z" stroke="currentColor" stroke-width="1.5"/>
            <path d="M12 6V2M12 22V18M6 12H2M22 12H18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="resource-content">
          <h3 class="resource-title">{{ resource.title }}</h3>
          <p class="resource-meta">{{ resource.subject }} &bull; {{ resource.size }}</p>
        </div>
        <div class="resource-actions">
          <button class="action-btn" title="Download">
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M10 3V13M10 13L6 9M10 13L14 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M3 15V16C3 17.1046 3.89543 18 5 18H15C16.1046 18 17 17.1046 17 16V15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
          <button class="action-btn" title="Delete">
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M4 6H16M6 6V16C6 17.1046 6.89543 18 8 18H12C13.1046 18 14 17.1046 14 16V6M8 6V4C8 3.44772 8.44772 3 9 3H11C11.5523 3 12 3.44772 12 4V6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const searchQuery = ref('')
const categoryFilter = ref('')

interface Resource {
  id: number
  title: string
  type: 'document' | 'worksheet' | 'video' | 'link'
  subject: string
  size: string
}

const resources = ref<Resource[]>([
  { id: 1, title: 'Algebra Basics Guide', type: 'document', subject: 'Mathematics', size: '2.4 MB' },
  { id: 2, title: 'Grammar Worksheet Set', type: 'worksheet', subject: 'English', size: '1.2 MB' },
  { id: 3, title: 'Physics Lab Tutorial', type: 'video', subject: 'Physics', size: '45 MB' },
  { id: 4, title: 'History Timeline', type: 'document', subject: 'History', size: '3.1 MB' },
  { id: 5, title: 'Chemistry Practice Problems', type: 'worksheet', subject: 'Chemistry', size: '890 KB' },
  { id: 6, title: 'Spanish Vocabulary', type: 'document', subject: 'Spanish', size: '1.5 MB' },
])

const filteredResources = computed(() => {
  let result = resources.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(r =>
      r.title.toLowerCase().includes(query) ||
      r.subject.toLowerCase().includes(query)
    )
  }

  if (categoryFilter.value) {
    const typeMap: Record<string, string> = {
      documents: 'document',
      worksheets: 'worksheet',
      videos: 'video',
      links: 'link'
    }
    result = result.filter(r => r.type === typeMap[categoryFilter.value])
  }

  return result
})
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

.page-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.search-filter {
  display: flex;
  gap: 16px;
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  background: white;
  width: 300px;
}

.search-icon {
  width: 18px;
  height: 18px;
  color: #afafaf;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 14px;
  background: transparent;
}

.search-input::placeholder {
  color: #afafaf;
}

.category-select {
  padding: 10px 14px;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  font-size: 14px;
  background: white;
  cursor: pointer;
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

.mt-16 {
  margin-top: 16px;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 80px 20px;
  background: white;
  border: 1px solid #e4e4e4;
  border-radius: 8px;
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

/* Resources Grid */
.resources-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}

.resource-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: white;
  border: 1px solid #e4e4e4;
  border-radius: 8px;
  transition: border-color 0.15s;
}

.resource-card:hover {
  border-color: #000;
}

.resource-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.resource-icon.document {
  background: rgba(131, 50, 46, 0.1);
  color: #83322E;
}

.resource-icon.worksheet {
  background: rgba(131, 50, 46, 0.1);
  color: #83322E;
}

.resource-icon.video {
  background: rgba(131, 50, 46, 0.1);
  color: #83322E;
}

.resource-icon.link {
  background: rgba(131, 50, 46, 0.1);
  color: #83322E;
}

.resource-icon svg {
  width: 24px;
  height: 24px;
}

.resource-content {
  flex: 1;
  min-width: 0;
}

.resource-title {
  font-size: 14px;
  font-weight: 500;
  color: #000;
  margin: 0 0 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.resource-meta {
  font-size: 12px;
  color: #727272;
  margin: 0;
}

.resource-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #727272;
}

.action-btn:hover {
  border-color: #000;
  color: #000;
}

.action-btn svg {
  width: 16px;
  height: 16px;
}

@media (max-width: 768px) {
  .page-actions {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .search-filter {
    flex-direction: column;
  }

  .search-input-wrapper {
    width: 100%;
  }

  .resources-grid {
    grid-template-columns: 1fr;
  }
}
</style>
