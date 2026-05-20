<!-- src/components/modals/EditStudentModal.vue -->
<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h2>Edit Student Details</h2>
        <button class="close-btn" @click="$emit('close')">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="modal-body">
  <div class="form-group">
    <label for="name">Full Name *</label>
    <input
      id="name"
      v-model="formData.name"
      type="text"
      required
      placeholder="Enter full name"
    />
  </div>

  <div class="form-group">
    <label for="email">Email *</label>
    <input
      id="email"
      v-model="formData.email"
      type="email"
      required
      placeholder="student@example.com"
    />
  </div>

  <div class="form-group">
    <label for="notes">Notes</label>
    <textarea
      id="notes"
      v-model="formData.notes"
      rows="3"
      placeholder="Add any notes about this student..."
    ></textarea>
  </div>

  <div class="form-group">
    <label class="checkbox-label">
      <input
        v-model="formData.profileComplete"
        type="checkbox"
      />
      <span>Profile Complete</span>
    </label>
  </div>

  <div class="modal-footer">
    <button type="button" class="btn btn-secondary" @click="$emit('close')">
      Cancel
    </button>
    <button type="submit" class="btn btn-primary" :disabled="saving">
      {{ saving ? 'Saving...' : 'Save Changes' }}
    </button>
  </div>
</form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { Student } from '@/api/admin';

const props = defineProps<{
  student: Student | null;
}>();

const emit = defineEmits<{
  close: [];
  save: [studentId: string, updates: Partial<Student>];
}>();

const saving = ref(false);

const formData = ref({
  name: '',
  email: '',
  notes: '',
  profileComplete: false
});

// Watch for student prop changes to populate form
watch(() => props.student, (student) => {
  if (student) {
    formData.value = {
      name: student.name,
      email: student.email,
      notes: student.notes || '',
      profileComplete: student.profileComplete
    };
  }
}, { immediate: true });

const handleSubmit = async () => {
  if (!props.student) return;
  
  try {
    saving.value = true;
    await emit('save', props.student.id, formData.value);
  } catch (error) {
    console.error('Error saving student:', error);
  } finally {
    saving.value = false;
  }
};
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
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 24px 16px;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h2 {
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 24px;
  color: #000;
  margin: 0;
}

.close-btn {
  padding: 8px;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: 6px;
  color: #868e96;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: #f8f9fa;
  color: #495057;
}

.modal-body {
  padding: 24px;
  overflow-y: auto;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  font-size: 14px;
  color: #212529;
  margin-bottom: 8px;
}

.form-group input[type="text"],
.form-group input[type="email"],
.form-group input[type="tel"] {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  color: #212529;
  transition: all 0.2s ease;
}

.form-group input:focus {
  outline: none;
  border-color: #1971c2;
  box-shadow: 0 0 0 3px rgba(25, 113, 194, 0.1);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.checkbox-label span {
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  color: #212529;
}

.modal-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 20px;
  border-top: 1px solid #e9ecef;
  margin-top: 8px;
}

.btn {
  padding: 10px 20px;
  border-radius: 8px;
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.btn-secondary {
  background: #f8f9fa;
  color: #495057;
}

.btn-secondary:hover {
  background: #e9ecef;
}

.btn-primary {
  background: #1971c2;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #1864ab;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.form-group textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  color: #212529;
  transition: all 0.2s ease;
  resize: vertical;
  min-height: 80px;
}

.form-group textarea:focus {
  outline: none;
  border-color: #1971c2;
  box-shadow: 0 0 0 3px rgba(25, 113, 194, 0.1);
}
</style>