<!-- src/pages/admin/StudentsPage.vue -->
<template>
  <div class="page-container">
    <div class="page-actions">
      <div class="search-filter">
        <div class="search-input-wrapper">
          <svg class="search-icon" viewBox="0 0 20 20" fill="none">
            <circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.5"/>
            <path d="M14 14L18 18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <input type="text" v-model="searchQuery" placeholder="Search students..." class="search-input" />
        </div>
      </div>
    </div>

    <!-- Edit Modal -->
    <div v-if="showEditModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>Edit Student</h2>
          <button class="btn-close" @click="closeModal">
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M5 5L15 15M5 15L15 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <form @submit.prevent="saveStudent" class="modal-body">
          <div class="form-group">
            <label for="edit-name">Name</label>
            <input 
              id="edit-name"
              type="text" 
              v-model="editForm.name" 
              required
              class="form-input"
            />
          </div>

          <div class="form-group">
            <label for="edit-email">Email</label>
            <input 
              id="edit-email"
              type="email" 
              v-model="editForm.email" 
              required
              class="form-input"
            />
            <div class="form-checkbox">
              <input 
                id="edit-email-verified"
                type="checkbox" 
                v-model="editForm.isEmailVerified"
              />
              <label for="edit-email-verified">Email verified</label>
            </div>
          </div>

          <div class="form-group">
            <label for="edit-stripe">Stripe Customer ID</label>
            <input 
              id="edit-stripe"
              type="text" 
              v-model="editForm.stripeCustomerId" 
              placeholder="Optional - for payment tracking"
              class="form-input"
              readonly
            />
            <small class="form-hint">Auto-generated, read-only</small>
          </div>

          <div class="form-group">
            <label>Account Status</label>
            <div class="form-checkbox">
              <input 
                id="edit-profile-complete"
                type="checkbox" 
                v-model="editForm.profileComplete"
              />
              <label for="edit-profile-complete">Profile complete</label>
            </div>
          </div>

          <div class="form-group">
            <label for="edit-enrolled-classes">Enrolled Classes</label>
            <div class="enrolled-classes-info">
              <span v-if="editForm.enrolledClassesCount > 0">
                {{ editForm.enrolledClassesCount }} active enrollment{{ editForm.enrolledClassesCount !== 1 ? 's' : '' }}
              </span>
              <span v-else class="no-enrollments">No active enrollments</span>
            </div>
          </div>

          <div class="form-group">
            <label for="edit-notes">Admin Notes</label>
            <textarea 
              id="edit-notes"
              v-model="editForm.notes" 
              rows="3"
              placeholder="Internal notes about this student (not visible to student)"
              class="form-input"
            ></textarea>
          </div>

          <div class="form-group">
            <label>Account Details</label>
            <div class="account-details">
              <div class="detail-row">
                <span class="detail-label">Created:</span>
                <span class="detail-value">{{ formatDate(editForm.createdAt) }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Last Updated:</span>
                <span class="detail-value">{{ formatDate(editForm.updatedAt) }}</span>
              </div>
            </div>
          </div>

          <div v-if="saveError" class="error-message">
            {{ saveError }}
          </div>

          <div class="modal-actions">
            <button type="button" @click="closeModal" class="btn-secondary">
              Cancel
            </button>
            <button type="submit" class="btn-primary" :disabled="saving">
              {{ saving ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <span>Loading students...</span>
    </div>

    <div v-else-if="filteredStudents.length === 0" class="empty-state">
      <svg class="empty-icon" viewBox="0 0 64 64" fill="none">
        <circle cx="24" cy="20" r="10" stroke="#afafaf" stroke-width="2"/>
        <path d="M8 56C8 44.9543 16.9543 36 28 36C39.0457 36 48 44.9543 48 56" stroke="#afafaf" stroke-width="2" stroke-linecap="round"/>
        <circle cx="46" cy="24" r="6" stroke="#afafaf" stroke-width="2"/>
        <path d="M40 56C40 48.268 46.268 42 54 42" stroke="#afafaf" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <h2>No students found</h2>
      <p v-if="searchQuery">No students match "{{ searchQuery }}"</p>
      <p v-else>Students will appear here once they register.</p>
    </div>

    <div v-else class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Status</th>
            <th>Enrollments</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="student in filteredStudents" :key="student.id">
            <td>
              <div class="user-cell">
                <div class="user-avatar">{{ student.name.charAt(0) }}</div>
                <div class="user-info">
                  <span class="user-name">{{ student.name }}</span>
                  <span v-if="!student.isEmailVerified" class="unverified-badge">
                    <svg viewBox="0 0 16 16" fill="none">
                      <path d="M8 1L10.5 6L16 6.75L12 10.5L13 16L8 13.25L3 16L4 10.5L0 6.75L5.5 6L8 1Z" fill="currentColor"/>
                    </svg>
                    Unverified
                  </span>
                </div>
              </div>
            </td>
            <td class="email-cell">{{ student.email }}</td>
            <td>
              <div class="status-badges">
                <span 
                  class="status-badge" 
                  :class="{ complete: student.profileComplete, incomplete: !student.profileComplete }"
                >
                  {{ student.profileComplete ? 'Complete' : 'Incomplete' }}
                </span>
                <span v-if="student.stripeCustomerId" class="status-badge payment-setup">
                  Payment Setup
                </span>
              </div>
            </td>
            <td>
              <div class="enrollments-cell">
                <span v-if="student.enrolledClassesCount && student.enrolledClassesCount > 0" class="enrollment-count">
                  {{ student.enrolledClassesCount }} class{{ student.enrolledClassesCount !== 1 ? 'es' : '' }}
                </span>
                <span v-else class="no-enrollments">None</span>
              </div>
            </td>
            <td>
              <div class="action-buttons">
                <button 
                  class="btn-icon" 
                  title="View Details"
                  @click="viewStudent(student)"
                >
                  <svg viewBox="0 0 20 20" fill="none">
                    <circle cx="10" cy="10" r="2" stroke="currentColor" stroke-width="1.5"/>
                    <path d="M2 10C2 10 5 4 10 4C15 4 18 10 18 10C18 10 15 16 10 16C5 16 2 10 2 10Z" stroke="currentColor" stroke-width="1.5"/>
                  </svg>
                </button>
                <button 
                  class="btn-icon" 
                  title="Edit Student"
                  @click="editStudent(student)"
                >
                  <svg viewBox="0 0 20 20" fill="none">
                    <path d="M14.5 3.5L16.5 5.5L6 16H4V14L14.5 3.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="filteredStudents.length > 0" class="table-footer">
      <span class="results-count">Showing {{ filteredStudents.length }} of {{ students.length }} students</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { adminApi, type Student } from '@/api/admin'
import { useRouter } from 'vue-router'

const router = useRouter()

// State
const students = ref<Student[]>([])
const loading = ref(true)
const searchQuery = ref('')
const showEditModal = ref(false)
const saving = ref(false)
const saveError = ref('')

const editForm = reactive({
  id: '',
  name: '',
  email: '',
  isEmailVerified: false,
  profileComplete: false,
  stripeCustomerId: '',
  enrolledClassesCount: 0,
  notes: '',
  createdAt: '',
  updatedAt: ''
})

// Load students on mount
onMounted(async () => {
  await loadStudents()
})

const loadStudents = async () => {
  try {
    loading.value = true
    const response = await adminApi.getStudents()
    students.value = response.students || []
  } catch (error) {
    console.error('Failed to load students:', error)
  } finally {
    loading.value = false
  }
}

const filteredStudents = computed(() => {
  if (!searchQuery.value) return students.value
  const query = searchQuery.value.toLowerCase()
  return students.value.filter(s =>
    s.name.toLowerCase().includes(query) ||
    s.email.toLowerCase().includes(query)
  )
})

const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-AU', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const editStudent = (student: Student) => {
  editForm.id = student.id
  editForm.name = student.name
  editForm.email = student.email
  editForm.isEmailVerified = student.isEmailVerified
  editForm.profileComplete = student.profileComplete
  editForm.stripeCustomerId = student.stripeCustomerId || ''
  editForm.enrolledClassesCount = student.enrolledClassesCount || 0
  editForm.notes = student.notes || ''
  editForm.createdAt = student.createdAt
  editForm.updatedAt = student.updatedAt
  showEditModal.value = true
  saveError.value = ''
}

const viewStudent = (student: Student) => {
  router.push(`/admin/students/${student.id}`)
}

const closeModal = () => {
  showEditModal.value = false
  saveError.value = ''
}

const saveStudent = async () => {
  saving.value = true
  saveError.value = ''
  
  try {
    const updates: Partial<Student> = {
      name: editForm.name,
      email: editForm.email,
      isEmailVerified: editForm.isEmailVerified,
      profileComplete: editForm.profileComplete,
      notes: editForm.notes || undefined,
    }

    await adminApi.updateStudent(editForm.id, updates)
    
    // Update local state
    const index = students.value.findIndex(s => s.id === editForm.id)
    if (index !== -1) {
      students.value[index] = {
        ...students.value[index],
        ...updates,
        updatedAt: new Date().toISOString()
      }
    }
    
    closeModal()
  } catch (error) {
    console.error('Save error:', error)
    saveError.value = error instanceof Error ? error.message : 'Failed to save student'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
/* Keep all your existing styles exactly as they are */
.page-container {
  max-width: 1200px;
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

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #e4e4e4;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #000;
}

.btn-close {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  color: #727272;
}

.btn-close:hover {
  background: #f5f5f5;
  color: #000;
}

.btn-close svg {
  width: 20px;
  height: 20px;
}

.modal-body {
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group:last-of-type {
  margin-bottom: 0;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #000;
}

.form-input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  font-size: 14px;
  font-family: inherit;
  transition: border-color 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: #000;
}

.form-input::placeholder {
  color: #afafaf;
}

textarea.form-input {
  resize: vertical;
  min-height: 60px;
}

.error-message {
  padding: 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 4px;
  color: #991b1b;
  font-size: 14px;
  margin-top: 16px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e4e4e4;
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
  transition: background 0.2s;
}

.btn-primary:hover:not(:disabled) {
  background: #333;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-secondary {
  padding: 10px 20px;
  background: white;
  color: #000;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background: #f5f5f5;
  border-color: #000;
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

.user-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #82312d 0%, #a94442 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.user-name {
  font-weight: 500;
}

.unverified-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #d97706;
  font-weight: 500;
}

.unverified-badge svg {
  width: 12px;
  height: 12px;
}

.email-cell {
  color: #727272;
}

.status-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 100px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.status-badge.complete {
  background: #eef5f0;
  color: #589e67;
}

.status-badge.incomplete {
  background: #fef3c7;
  color: #b45309;
}

.status-badge.payment-setup {
  background: #ede9fe;
  color: #7c3aed;
}

.enrollments-cell {
  color: #000;
}

.enrollment-count {
  font-weight: 500;
}

.no-enrollments {
  color: #afafaf;
  font-size: 13px;
}

.enrolled-classes-info {
  padding: 12px;
  background: #f9fafb;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  font-size: 14px;
  color: #000;
}

.enrolled-classes-info .no-enrollments {
  color: #afafaf;
}

.form-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
}

.form-checkbox input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.form-checkbox label {
  margin: 0;
  cursor: pointer;
  font-weight: 400;
}

.form-hint {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #727272;
  font-style: italic;
}

.account-details {
  padding: 12px;
  background: #f9fafb;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
}

.detail-row:not(:last-child) {
  border-bottom: 1px solid #e4e4e4;
}

.detail-label {
  font-size: 13px;
  color: #727272;
  font-weight: 500;
}

.detail-value {
  font-size: 13px;
  color: #000;
}

.action-buttons {
  display: flex;
  gap: 8px;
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
  transition: all 0.2s;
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
  .page-actions {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .search-input-wrapper {
    width: 100%;
  }

  .table-container {
    overflow-x: auto;
  }

  .data-table {
    min-width: 600px;
  }

  .modal-content {
    max-width: 100%;
    margin: 0;
  }
}
</style>