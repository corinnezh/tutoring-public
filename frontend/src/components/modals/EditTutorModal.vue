<template>
  <div v-if="showModal" class="modal-overlay" @click="closeModal">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h2>Edit Tutor</h2>
        <button class="btn-close" @click="closeModal">
          <svg viewBox="0 0 20 20" fill="none">
            <path d="M5 5L15 15M5 15L15 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>

      <form @submit.prevent="saveTutor" class="modal-body">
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
          <label for="edit-status">Status</label>
          <select 
            id="edit-status"
            v-model="editForm.tutorStatus" 
            class="form-input"
            required
          >
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        <div class="form-group">
          <label>Account Details</label>
          <div class="account-details">
            <div class="detail-row">
              <span class="detail-label">Created:</span>
              <span class="detail-value">{{ formatDate(editForm.createdAt) }}</span>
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
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { adminApi, type Tutor } from '@/api/admin'

const emit = defineEmits<{
  close: []
  updated: []
}>()

const showModal = ref(false)
const saving = ref(false)
const saveError = ref('')

const editForm = reactive({
  id: '',
  name: '',
  email: '',
  isEmailVerified: false,
  tutorStatus: 'pending' as 'pending' | 'active' | 'rejected' | 'suspended',
  createdAt: ''
})

const openModal = (tutor: Tutor) => {
  editForm.id = tutor.id
  editForm.name = tutor.name
  editForm.email = tutor.email
  editForm.isEmailVerified = tutor.isEmailVerified
  editForm.tutorStatus = tutor.tutorStatus
  editForm.createdAt = tutor.createdAt
  showModal.value = true
  saveError.value = ''
}

const closeModal = () => {
  showModal.value = false
  saveError.value = ''
}

const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-AU', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric'
  })
}

const saveTutor = async () => {
  saving.value = true
  saveError.value = ''
  
  try {
    await adminApi.updateTutor(editForm.id, {
      name: editForm.name,
      email: editForm.email,
      isEmailVerified: editForm.isEmailVerified,
      tutorStatus: editForm.tutorStatus,
    })
    
    emit('updated')
    closeModal()
  } catch (error: any) {
    saveError.value = error.response?.data?.error || 'Failed to save tutor'
  } finally {
    saving.value = false
  }
}

defineExpose({
  openModal
})
</script>

<style scoped>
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
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e4e4e4;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  color: #000;
}

.btn-close {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: #727272;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-close:hover {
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

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #000;
}

.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  font-size: 14px;
  font-family: inherit;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #82312d;
}

.form-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}

.form-checkbox input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.form-checkbox label {
  margin: 0;
  font-weight: 400;
  font-size: 13px;
  cursor: pointer;
}

.account-details {
  background: #f9f9f9;
  padding: 12px;
  border-radius: 4px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.detail-label {
  font-size: 13px;
  color: #727272;
}

.detail-value {
  font-size: 13px;
  color: #000;
}

.error-message {
  background: #fee;
  border: 1px solid #fcc;
  color: #c33;
  padding: 12px;
  border-radius: 4px;
  margin-bottom: 16px;
  font-size: 14px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e4e4e4;
}

.btn-secondary {
  padding: 10px 20px;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  background: white;
  color: #000;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-secondary:hover {
  background: #f9f9f9;
}

.btn-primary {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  background: #82312d;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-primary:hover:not(:disabled) {
  background: #6b2825;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
