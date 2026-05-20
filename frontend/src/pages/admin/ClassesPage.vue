<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Classes</h1>
      <p class="page-subtitle">Manage classes and schedules</p>
    </div>
    <div class="page-actions">
      <div class="search-filter">
        <div class="search-input-wrapper">
          <svg class="search-icon" viewBox="0 0 20 20" fill="none">
            <circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.5"/>
            <path d="M14 14L18 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <input type="text" v-model="searchQuery" placeholder="Search classes..." class="search-input" />
        </div>
      </div>
      <button @click="showCreateClassModal = true" class="btn-primary">+ Create Class</button>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <span>Loading classes...</span>
    </div>

    <div v-else-if="filteredClasses.length === 0" class="empty-state">
      <svg class="empty-icon" viewBox="0 0 64 64" fill="none">
        <path d="M8 20L32 8L56 20L32 32L8 20Z" stroke="#afafaf" stroke-width="2"/>
        <path d="M8 20V44L32 56L56 44V20" stroke="#afafaf" stroke-width="2"/>
        <path d="M32 32V56" stroke="#afafaf" stroke-width="2"/>
      </svg>
      <h2>No classes yet</h2>
      <p v-if="searchQuery">No classes match "{{ searchQuery }}"</p>
      <p v-else>Create your first class to get started.</p>
      <button @click="showCreateClassModal = true" class="btn-primary mt-16">+ Create First Class</button>
    </div>

    <div v-else class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Class</th>
            <th>Schedule</th>
            <th>Duration</th>
            <th>Capacity</th>
            <th>Type</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="cls in filteredClasses"
            :key="cls.id"
            @click="viewClass(cls.id)"
            class="clickable-row"
          >
            <td>
              <div class="subject-cell">
                <div class="subject-icon">
                  <svg viewBox="0 0 20 20" fill="none">
                    <path d="M2 5L10 2L18 5L10 8L2 5Z" stroke="currentColor" stroke-width="1.5"/>
                    <path d="M2 5V12L10 15L18 12V5" stroke="currentColor" stroke-width="1.5"/>
                  </svg>
                </div>
                <div class="subject-info">
                  <span class="subject-name">{{ cls.yearLevel }} {{ cls.subjectName }}</span>
                  <span v-if="cls.description" class="subject-desc">{{ truncate(cls.description, 40) }}</span>
                </div>
              </div>
            </td>
            <td class="schedule-cell">
              <span class="day">{{ formatDayOfWeek(cls.dayOfWeek) }}</span>
              <span class="time">{{ cls.startTime }}</span>
            </td>
            <td>{{ cls.durationMinutes }} min</td>
            <td>
              <div class="capacity-cell">
                <div class="capacity-bar">
                  <div
                    class="capacity-fill"
                    :style="{ width: `${getCapacityPercent(cls)}%` }"
                    :class="{ full: getCapacityPercent(cls) >= 100 }"
                  ></div>
                </div>
                <span class="capacity-text">{{ cls.enrollmentCount || 0 }}/{{ cls.maxCapacity }}</span>
              </div>
            </td>
            <td>
              <span class="type-badge" :class="cls.bookingType">
                {{ formatBookingType(cls.bookingType) }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="filteredClasses.length > 0" class="table-footer">
      <span class="results-count">Showing {{ filteredClasses.length }} of {{ classes.length }} classes</span>    </div>

    <!-- Create Class Modal -->
    <CreateClassGroupModal
      v-if="showCreateClassModal"
      :tutors="activeTutors"
      @close="showCreateClassModal = false"
      @created="handleClassCreated"
    />

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { adminApi } from '@/api/admin'
import type { ActiveTutor, Student } from '@/api/admin'
import CreateClassGroupModal from '@/components/modals/CreateClassGroupModal.vue'

interface ClassWithDetails {
  id: string
  subjectId: string
  subjectName: string
  yearLevel: string
  termId: string
  tutorId: string
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
  startTime: string
  durationMinutes: number
  maxCapacity: number
  bookingType: 'open' | 'private' | 'admin_only'
  meetingLink?: string
  description?: string
  notes?: string
  enrollmentCount?: number
}

// ✅ Use local reactive data instead of props
const classes = ref<ClassWithDetails[]>([])
const activeTutors = ref<ActiveTutor[]>([])
const loading = ref(true)

const router = useRouter()
const showCreateClassModal = ref(false)
const searchQuery = ref('')

// ✅ Fetch data function
async function loadData() {
  loading.value = true
  try {
    const [classesResponse, tutorsResponse] = await Promise.all([
      adminApi.getAllClasses(),
      adminApi.getActiveTutors()
    ])
    
    classes.value = classesResponse.classes || []
    activeTutors.value = tutorsResponse.activeTutors || []
    
  } catch (error) {
    console.error('Failed to load classes:', error)
  } finally {
    loading.value = false
  }
}

// ✅ Load on mount
onMounted(() => {
  loadData()
})

const filteredClasses = computed(() => {
  if (!searchQuery.value) return classes.value
  const query = searchQuery.value.toLowerCase()
  return classes.value.filter(c =>
    c.subjectName?.toLowerCase().includes(query) ||
    c.yearLevel?.toLowerCase().includes(query) ||
    c.description?.toLowerCase().includes(query)
  )
})

function truncate(text: string, length: number) {
  if (text.length <= length) return text
  return text.substring(0, length) + '...'
}

function getCapacityPercent(cls: ClassWithDetails) {
  return ((cls.enrollmentCount || 0) / cls.maxCapacity) * 100
}

function formatDayOfWeek(day: string) {
  return day.charAt(0).toUpperCase() + day.slice(1)
}

function formatBookingType(type: string) {
  switch (type) {
    case 'open':
      return 'Open'
    case 'private':
      return 'Private'
    case 'admin_only':
      return 'Admin Only'
    default:
      return type
  }
}

function viewClass(id: string) {
  router.push(`/admin/classes/${id}`)
}

// ✅ Refresh data after creating class
async function handleClassCreated() {
  showCreateClassModal.value = false
  await loadData()  // Reload the classes!
}
</script>

<style scoped>
.page-container {
  padding: 24px 32px;
  max-width: 1400px;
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
  gap: 16px;
}

.search-filter {
  flex: 1;
  max-width: 400px;
}

.search-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 12px;
  width: 18px;
  height: 18px;
  color: #9ca3af;
  pointer-events: none;
}

.search-input {
  width: 100%;
  padding: 10px 12px 10px 40px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #83322E;
  box-shadow: 0 0 0 3px rgba(131, 50, 46, 0.1);
}

.btn-primary {
  padding: 10px 20px;
  background: #83322E;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
  white-space: nowrap;
}

.btn-primary:hover {
  background: #2563eb;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64px 24px;
  gap: 16px;
  color: #6b7280;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #e5e7eb;
  border-top-color: #83322E;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64px 24px;
  text-align: center;
}

.empty-icon {
  width: 80px;
  height: 80px;
  margin-bottom: 24px;
  opacity: 0.5;
}

.empty-state h2 {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.empty-state p {
  font-size: 14px;
  color: #6b7280;
  margin: 0 0 24px 0;
}

.mt-16 {
  margin-top: 16px;
}

.table-container {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table thead {
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.data-table th {
  padding: 12px 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.data-table tbody tr {
  border-bottom: 1px solid #f3f4f6;
  transition: background 0.15s;
}

.data-table tbody tr:last-child {
  border-bottom: none;
}

.clickable-row {
  cursor: pointer;
}

.clickable-row:hover {
  background: #f9fafb;
}

.data-table td {
  padding: 16px;
  font-size: 14px;
  color: #1a1a1a;
}

.subject-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.subject-icon {
  width: 36px;
  height: 36px;
  background: rgba(131, 50, 46, 0.1);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.subject-icon svg {
  width: 20px;
  height: 20px;
  color: #83322E;
}

.subject-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.subject-name {
  font-weight: 500;
  color: #1a1a1a;
}

.subject-desc {
  font-size: 13px;
  color: #6b7280;
}

.schedule-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.day {
  font-weight: 500;
  color: #1a1a1a;
}

.time {
  font-size: 13px;
  color: #6b7280;
}

.capacity-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.capacity-bar {
  flex: 1;
  height: 6px;
  background: #f3f4f6;
  border-radius: 3px;
  overflow: hidden;
}

.capacity-fill {
  height: 100%;
  background: #83322E;
  border-radius: 3px;
  transition: width 0.3s;
}

.capacity-fill.full {
  background: #ef4444;
}

.capacity-text {
  font-size: 13px;
  color: #6b7280;
  white-space: nowrap;
}

.type-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

.type-badge.open {
  background: #dcfce7;
  color: #166534;
}

.type-badge.private {
  background: #fef3c7;
  color: #92400e;
}

.type-badge.admin_only {
  background: #f3e8ff;
  color: #6b21a8;
}

.table-footer {
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.results-count {
  font-size: 13px;
  color: #6b7280;
}
</style>