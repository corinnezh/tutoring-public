<template>
  <NotificationModal :is-open="isOpen" title="Send Notification" @close="handleClose">
    <form @submit.prevent="handleSubmit" class="broadcast-form">
      <!-- Recipient Selection -->
      <div class="form-group">
        <label for="recipients">Send to</label>
        <select
          id="recipients"
          v-model="form.recipients"
          required
          class="form-select"
        >
          <option value="">Select recipients...</option>
          <option value="students">All Students</option>
          <option value="tutors">All Tutors</option>
          <option value="all">Everyone (Students & Tutors)</option>
        </select>
      </div>

      <!-- Title -->
      <div class="form-group">
        <label for="title">Title</label>
        <div class="input-wrapper">
          <input
            id="title"
            v-model="form.title"
            type="text"
            placeholder="Enter notification title"
            required
            maxlength="100"
            class="form-input"
          />
          <span class="char-count">{{ form.title.length }}/100</span>
        </div>
      </div>

      <!-- Message -->
      <div class="form-group">
        <label for="message">Message</label>
        <div class="textarea-wrapper">
          <textarea
            id="message"
            v-model="form.message"
            placeholder="Start typing your message..."
            required
            rows="6"
            maxlength="1000"
            class="form-textarea"
            @input="handleTextareaInput"
            ref="textareaRef"
          />
          <div class="textarea-footer">
            <span class="char-count">{{ form.message.length }}/1000</span>
          </div>
        </div>
      </div>

      <!-- Success Message -->
      <div v-if="successMessage" class="alert alert-success">
        <svg class="alert-icon" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd" />
        </svg>
        <span>{{ successMessage }}</span>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="alert alert-error">
        <svg class="alert-icon" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clip-rule="evenodd" />
        </svg>
        <span>{{ error }}</span>
      </div>

      <!-- Action Buttons -->
      <div class="form-actions">
        <button
          type="button"
          @click="resetForm"
          class="btn btn-secondary"
          :disabled="loading"
        >
          Clear
        </button>
        <button
          type="submit"
          class="btn btn-primary"
          :disabled="loading || !form.recipients || !form.title || !form.message"
        >
          {{ loading ? 'Sending...' : 'Send' }}
        </button>
      </div>
    </form>
  </NotificationModal>
</template>

<script setup lang="ts">
import { ref, reactive, watch, nextTick } from 'vue'
import { useNotifications } from '@/api/notifications'
import NotificationModal from './NotificationModal.vue'

interface Props {
  isOpen: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const {
  loading,
  error,
  broadcastToStudents,
  broadcastToTutors,
  broadcastToAll
} = useNotifications()

const successMessage = ref('')
const textareaRef = ref<HTMLTextAreaElement>()

const form = reactive({
  recipients: '',
  title: '',
  message: ''
})

const handleTextareaInput = () => {
  // Auto-resize textarea
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
    textareaRef.value.style.height = `${textareaRef.value.scrollHeight}px`
  }
}

const handleSubmit = async () => {
  successMessage.value = ''

  try {
    const payload = {
      title: form.title,
      message: form.message
    }

    let result

    switch (form.recipients) {
      case 'students':
        result = await broadcastToStudents(payload)
        break
      case 'tutors':
        result = await broadcastToTutors(payload)
        break
      case 'all':
        result = await broadcastToAll(payload)
        break
    }

    successMessage.value = result.message
    resetForm()

    // Clear success message and close modal after 2 seconds
    setTimeout(() => {
      successMessage.value = ''
      emit('close')
    }, 2000)
  } catch (err) {
    console.error('Failed to send notification:', err)
  }
}

const resetForm = () => {
  form.recipients = ''
  form.title = ''
  form.message = ''
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
  }
}

const handleClose = () => {
  resetForm()
  successMessage.value = ''
  emit('close')
}

// Reset form when modal is closed
watch(() => props.isOpen, (newVal) => {
  if (!newVal) {
    resetForm()
    successMessage.value = ''
  } else {
    // Focus title input when modal opens
    nextTick(() => {
      const titleInput = document.getElementById('title') as HTMLInputElement
      if (titleInput) {
        titleInput.focus()
      }
    })
  }
})
</script>

<style scoped>
.broadcast-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

label {
  font-weight: 400;
  color: rgba(0, 0, 0, 0.65);
  font-size: 13px;
  letter-spacing: -0.1px;
}

.input-wrapper {
  position: relative;
}

.form-select,
.form-input,
.form-textarea {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 3px;
  font-size: 14px;
  font-family: inherit;
  transition: all 0.1s ease;
  background: #ffffff;
  color: rgba(0, 0, 0, 0.9);
  box-shadow: rgba(15, 15, 15, 0.03) 0px 0px 0px 1px;
}

.form-select:focus,
.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: rgba(0, 0, 0, 0.15);
  box-shadow: rgba(15, 15, 15, 0.1) 0px 0px 0px 1px;
  background: #ffffff;
}

.form-select:hover,
.form-input:hover,
.form-textarea:hover {
  border-color: rgba(0, 0, 0, 0.12);
}

.form-select {
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23000' fill-opacity='0.4' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  padding-right: 32px;
}

.form-textarea {
  resize: none;
  min-height: 140px;
  line-height: 1.6;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(0, 0, 0, 0.2) transparent;
}

.form-textarea::-webkit-scrollbar {
  width: 6px;
}

.form-textarea::-webkit-scrollbar-track {
  background: transparent;
}

.form-textarea::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

.form-textarea::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.3);
}

.textarea-wrapper {
  position: relative;
}

.textarea-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 6px;
}

.char-count {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.4);
  font-weight: 400;
}

.alert {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 3px;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.5;
}

.alert-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.alert-success {
  background-color: rgba(16, 185, 129, 0.08);
  color: #065f46;
  border: 1px solid rgba(16, 185, 129, 0.2);
}

.alert-success .alert-icon {
  color: #10b981;
}

.alert-error {
  background-color: rgba(239, 68, 68, 0.08);
  color: #991b1b;
  border: 1px solid rgba(239, 68, 68, 0.2);
}

.alert-error .alert-icon {
  color: #ef4444;
}

.form-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 4px;
  padding-top: 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.btn {
  padding: 6px 12px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 3px;
  font-size: 13px;
  font-weight: 400;
  cursor: pointer;
  transition: all 0.1s ease;
  font-family: inherit;
  letter-spacing: -0.1px;
}

.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: rgba(0, 0, 0, 0.02);
  color: rgba(0, 0, 0, 0.7);
}

.btn-secondary:hover:not(:disabled) {
  background-color: rgba(0, 0, 0, 0.05);
  border-color: rgba(0, 0, 0, 0.12);
}

.btn-primary {
  background-color: rgba(0, 0, 0, 0.9);
  color: white;
  border-color: rgba(0, 0, 0, 0.9);
}

.btn-primary:hover:not(:disabled) {
  background-color: rgba(0, 0, 0, 1);
  border-color: rgba(0, 0, 0, 1);
}

.btn-primary:disabled {
  background-color: rgba(0, 0, 0, 0.3);
  border-color: rgba(0, 0, 0, 0.3);
}
</style>
