<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Tutors</h1>
      <p class="page-subtitle">Manage tutor accounts and approvals</p>
    </div>

    <!-- Sub-tabs for All/Pending -->
    <div class="tabs-container">
      <div class="tabs">
        <button
          :class="['tab', { active: activeSubTab === 'all' }]"
          @click="activeSubTab = 'all'"
        >
          All Tutors
          <span class="tab-count">({{ allTutors.length }})</span>
        </button>
        <button
          :class="['tab', { active: activeSubTab === 'pending' }]"
          @click="activeSubTab = 'pending'"
        >
          Pending Approval
          <span v-if="pendingTutors.length > 0" class="tab-badge">{{ pendingTutors.length }}</span>
        </button>
      </div>
    </div>

    <!-- All Tutors -->
    <div v-if="activeSubTab === 'all'">
      <div class="page-actions">
        <div class="search-input-wrapper">
          <svg class="search-icon" viewBox="0 0 20 20" fill="none">
            <circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.5"/>
            <path d="M14 14L18 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <input type="text" v-model="searchQuery" placeholder="Search tutors..." class="search-input" />
        </div>
        
        <div class="filters">
          <div class="filter-group">
            <label class="filter-label">Status</label>
            <select v-model="statusFilter" class="filter-select">
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">Sort By</label>
            <select v-model="sortBy" class="filter-select">
              <option value="recent">Most Recent</option>
              <option value="oldest">Oldest First</option>
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
              <option value="email">Email</option>
            </select>
          </div>

          <button 
            v-if="statusFilter !== 'all' || sortBy !== 'recent' || searchQuery"
            @click="clearFilters" 
            class="btn-clear-filters"
          >
            Clear Filters
          </button>
        </div>
      </div>

      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <span>Loading tutors...</span>
      </div>

      <div v-else-if="filteredAndSortedTutors.length === 0" class="empty-state">
        <svg class="empty-icon" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="20" r="10" stroke="#afafaf" stroke-width="2"/>
          <path d="M16 56C16 42.7452 26.7452 32 40 32C53.2548 32 64 42.7452 64 56" stroke="#afafaf" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <h2>No tutors found</h2>
        <p v-if="searchQuery || statusFilter !== 'all'">
          No tutors match your current filters.
        </p>
        <p v-else>Tutors will appear here once they register and are approved.</p>
      </div>

      <div v-else class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Tutor</th>
              <th>Email</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="tutor in filteredAndSortedTutors" :key="tutor.id">
              <td>
                <div class="user-cell">
                  <div class="user-avatar" :class="tutor.tutorStatus">{{ tutor.name.charAt(0) }}</div>
                  <span class="user-name">{{ tutor.name }}</span>
                </div>
              </td>
              <td class="email-cell">{{ tutor.email }}</td>
              <td>
                <span class="status-badge" :class="tutor.tutorStatus">
                  {{ formatStatus(tutor.tutorStatus) }}
                </span>
              </td>
              <td class="date-cell">{{ formatDate(tutor.createdAt) }}</td>
              <td>
                <div class="action-buttons">
                  <button 
                    @click="handleEditTutor(tutor)" 
                    class="btn-icon" 
                    title="Edit"
                  >
                    <svg viewBox="0 0 20 20" fill="none">
                      <path d="M14.5 2.5L17.5 5.5L7 16H4V13L14.5 2.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="filteredAndSortedTutors.length > 0" class="table-footer">
        <span class="results-count">
          Showing {{ filteredAndSortedTutors.length }} of {{ allTutors.length }} tutors
        </span>
      </div>
    </div>

    <!-- Pending Tutors -->
    <div v-if="activeSubTab === 'pending'">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <span>Loading tutors...</span>
      </div>

      <div v-else-if="pendingTutors.length === 0" class="empty-state">
        <svg class="empty-icon" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="20" r="10" stroke="#afafaf" stroke-width="2"/>
          <path d="M16 56C16 42.7452 26.7452 32 40 32" stroke="#afafaf" stroke-width="2" stroke-linecap="round"/>
          <path d="M48 44V56M42 50H54" stroke="#afafaf" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <h2>No pending applications</h2>
        <p>New tutor applications will appear here for your review.</p>
      </div>

      <div v-else class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Tutor</th>
              <th>Email</th>
              <th>Applied</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="tutor in pendingTutors" :key="tutor.id" class="pending-row">
              <td>
                <div class="user-cell">
                  <div class="user-avatar pending">{{ tutor.name.charAt(0) }}</div>
                  <span class="user-name">{{ tutor.name }}</span>
                </div>
              </td>
              <td class="email-cell">{{ tutor.email }}</td>
              <td class="date-cell">{{ formatDate(tutor.createdAt) }}</td>
              <td>
                <div class="action-buttons">
                  <button
                    @click="approveTutor(tutor.id)"
                    class="btn-approve"
                    :disabled="processing"
                  >
                    <svg viewBox="0 0 16 16" fill="none">
                      <path d="M3 8L6.5 11.5L13 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    Approve
                  </button>
                  <button
                    @click="rejectTutor(tutor.id)"
                    class="btn-reject"
                    :disabled="processing"
                  >
                    <svg viewBox="0 0 16 16" fill="none">
                      <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    Reject
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Edit Tutor Modal -->
    <EditTutorModal 
      ref="editModalRef"
      @close="handleTutorUpdated"
      @updated="handleTutorUpdated"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { adminApi, type Tutor } from '@/api/admin'
import EditTutorModal from '@/components/modals/EditTutorModal.vue'

const props = defineProps<{
  pendingTutors: Tutor[]
  allTutors: Tutor[]
  loading: boolean
}>()

const emit = defineEmits<{
  'refresh-data': []
}>()

const activeSubTab = ref<'pending' | 'all'>('all')
const processing = ref(false)
const searchQuery = ref('')
const statusFilter = ref<'all' | 'active' | 'pending' | 'rejected' | 'suspended'>('all')
const sortBy = ref<'recent' | 'oldest' | 'name-asc' | 'name-desc' | 'email'>('recent')
const editModalRef = ref<InstanceType<typeof EditTutorModal> | null>(null)

const filteredAndSortedTutors = computed(() => {
  let tutors = [...props.allTutors]

  // Apply search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    tutors = tutors.filter(t =>
      t.name.toLowerCase().includes(query) ||
      t.email.toLowerCase().includes(query)
    )
  }

  // Apply status filter
  if (statusFilter.value !== 'all') {
    tutors = tutors.filter(t => t.tutorStatus === statusFilter.value)
  }

  // Apply sorting
  tutors.sort((a, b) => {
    switch (sortBy.value) {
      case 'recent':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      case 'name-asc':
        return a.name.localeCompare(b.name)
      case 'name-desc':
        return b.name.localeCompare(a.name)
      case 'email':
        return a.email.localeCompare(b.email)
      default:
        return 0
    }
  })

  return tutors
})

function clearFilters() {
  searchQuery.value = ''
  statusFilter.value = 'all'
  sortBy.value = 'recent'
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatStatus(status: string) {
  const statuses: Record<string, string> = {
    pending: 'Pending',
    active: 'Active',
    rejected: 'Rejected',
    suspended: 'Suspended',
  }
  return statuses[status] || status
}

async function approveTutor(tutorId: string) {
  if (!confirm('Are you sure you want to approve this tutor?')) return

  processing.value = true
  try {
    await adminApi.approveTutor(tutorId)
    emit('refresh-data')
  } catch (error: any) {
    alert(error.response?.data?.error || 'Failed to approve tutor')
  } finally {
    processing.value = false
  }
}

async function rejectTutor(tutorId: string) {
  if (!confirm('Are you sure you want to reject this tutor application?')) return

  processing.value = true
  try {
    await adminApi.rejectTutor(tutorId)
    emit('refresh-data')
  } catch (error: any) {
    alert(error.response?.data?.error || 'Failed to reject tutor')
  } finally {
    processing.value = false
  }
}

function handleEditTutor(tutor: Tutor) {
  editModalRef.value?.openModal(tutor)
}

function handleTutorUpdated() {
  emit('refresh-data')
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

/* Tabs */
.tabs-container {
  margin-bottom: 24px;
}

.tabs {
  display: flex;
  gap: 8px;
  border-bottom: 1px solid #e4e4e4;
}

.tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  font-size: 14px;
  font-weight: 500;
  color: #727272;
  cursor: pointer;
  transition: all 0.15s ease;
  margin-bottom: -1px;
}

.tab:hover {
  color: #000;
}

.tab.active {
  color: #000;
  border-bottom-color: #000;
}

.tab-badge {
  background: rgba(131, 50, 46, 0.1);
  color: #83322E;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
}

.tab-count {
  color: #afafaf;
}

/* Page Actions */
.page-actions {
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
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
  max-width: 400px;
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

/* Filters */
.filters {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-label {
  font-size: 12px;
  font-weight: 500;
  color: #727272;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.filter-select {
  padding: 10px 14px;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  background: white;
  font-size: 14px;
  color: #000;
  cursor: pointer;
  outline: none;
  transition: border-color 0.15s ease;
  min-width: 160px;
}

.filter-select:hover {
  border-color: #000;
}

.filter-select:focus {
  border-color: #000;
}

.btn-clear-filters {
  padding: 10px 16px;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  background: white;
  font-size: 14px;
  color: #727272;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.btn-clear-filters:hover {
  background: #f5f5f5;
  border-color: #000;
  color: #000;
}

/* Loading State */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: #727272;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #e4e4e4;
  border-top-color: #000;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 80px 20px;
  background: white;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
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

/* Table */
.table-container {
  background: white;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  overflow: hidden;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th {
  text-align: left;
  padding: 16px 20px;
  font-size: 12px;
  font-weight: 600;
  color: #727272;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: #fafafa;
  border-bottom: 1px solid #e4e4e4;
}

.data-table td {
  padding: 16px 20px;
  font-size: 14px;
  color: #000;
  border-bottom: 1px solid #f2f2f2;
}

.data-table tr:last-child td {
  border-bottom: none;
}

.data-table tr:hover {
  background: #fafafa;
}

.pending-row {
  background: #fffbf5;
}

.pending-row:hover {
  background: #fff8ed;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #83322E 0%, #6B2824 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.user-avatar.pending {
  background: linear-gradient(135deg, #83322E 0%, #6B2824 100%);
}

.user-avatar.active {
  background: linear-gradient(135deg, #83322E 0%, #6B2824 100%);
}

.user-avatar.rejected {
  background: linear-gradient(135deg, #ef4444 0%, #f87171 100%);
}

.user-avatar.suspended {
  background: linear-gradient(135deg, #727272 0%, #9e9e9e 100%);
}

.user-name {
  font-weight: 500;
}

.email-cell {
  color: #727272;
}

.date-cell {
  color: #727272;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 100px;
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
}

.status-badge.pending {
  background: rgba(131, 50, 46, 0.1);
  color: #83322E;
}

.status-badge.active {
  background: rgba(131, 50, 46, 0.1);
  color: #83322E;
}

.status-badge.rejected {
  background: #fef2f2;
  color: #ef4444;
}

.status-badge.suspended {
  background: #f5f5f5;
  color: #727272;
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 8px;
}

.btn-approve,
.btn-reject {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-approve {
  background: rgba(131, 50, 46, 0.1);
  color: #83322E;
}

.btn-approve:hover:not(:disabled) {
  background: #83322E;
  color: white;
}

.btn-reject {
  background: #fef2f2;
  color: #ef4444;
}

.btn-reject:hover:not(:disabled) {
  background: #ef4444;
  color: white;
}

.btn-approve svg,
.btn-reject svg {
  width: 14px;
  height: 14px;
}

.btn-approve:disabled,
.btn-reject:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-icon {
  width: 32px;
  height: 32px;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}

.btn-icon:hover {
  background: #f5f5f5;
  border-color: #000;
}

.btn-icon svg {
  width: 16px;
  height: 16px;
  color: #727272;
}

.btn-icon:hover svg {
  color: #000;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
}

.results-count {
  font-size: 14px;
  color: #727272;
}

@media (max-width: 768px) {
  .search-input-wrapper {
    max-width: 100%;
  }

  .filters {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-select {
    width: 100%;
  }

  .btn-clear-filters {
    width: 100%;
  }

  .table-container {
    overflow-x: auto;
  }

  .data-table {
    min-width: 600px;
  }

  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }

  .btn-approve,
  .btn-reject {
    padding: 6px 10px;
    font-size: 12px;
  }
}
</style>