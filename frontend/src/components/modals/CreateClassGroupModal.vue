<template>
  <div class="modal-overlay" @click="emit('close')">
    <div class="modal" @click.stop>
      <div class="modal-header">
        <h2>Create New Class</h2>
        <button @click="emit('close')" class="btn-close">✕</button>
      </div>

      <form @submit.prevent="handleSubmit" class="modal-form">
        <!-- Subject Selection -->
        <div class="form-group">
          <label>Subject *</label>
          <select v-model="selectedSubjectId" required>
            <option value="">Select a subject</option>
            <option v-for="subject in subjects" :key="subject.id" :value="subject.id">
              {{ subject.name }}
            </option>
          </select>
        </div>

        <!-- REMOVED: Pricing info cards -->

        <div class="section-divider">
          <span>Class Details</span>
        </div>

        <!-- Year Level -->
        <div class="form-group">
          <label>Year Level *</label>
          <select v-model="classData.yearLevel" required>
            <option value="">Select year level</option>
            <option value="Year 11">Year 11</option>
            <option value="Year 12">Year 12</option>
          </select>
          <!-- REMOVED: Helper text showing term price -->
        </div>

        <!-- Term Selection -->
        <div class="form-group">
          <label>Term *</label>
          <select v-model="selectedTermId" required>
            <option value="">Select a term</option>
            <option value="__new__">+ Create new term</option>
            <option v-for="term in terms" :key="term.id" :value="term.id">
              {{ term.name }} ({{ formatDate(term.startDate) }} - {{ formatDate(term.endDate) }})
            </option>
          </select>
        </div>

        <!-- New Term Fields -->
        <template v-if="selectedTermId === '__new__'">
          <div class="new-term-fields">
            <div class="form-group">
              <label>Term Name *</label>
              <input
                v-model="newTermData.name"
                type="text"
                placeholder="e.g., Term 1 2025"
                required
              />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Start Date *</label>
                <input
                  v-model="newTermData.startDate"
                  type="date"
                  required
                />
              </div>

              <div class="form-group">
                <label>End Date *</label>
                <input
                  v-model="newTermData.endDate"
                  type="date"
                  required
                />
              </div>
            </div>
          </div>
        </template>

        <div class="form-group">
          <label>Tutor *</label>
          <select v-model="classData.tutorId" required>
            <option value="">Select a tutor</option>
            <option v-for="tutor in props.tutors" :key="tutor.id" :value="tutor.id">
              {{ tutor.name }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label>Weekly Schedule *</label>
          <WeeklyTimeSlotPicker v-model="timeSlot" />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Maximum Capacity *</label>
            <input
              v-model.number="classData.maxCapacity"
              type="number"
              min="1"
              max="50"
              placeholder="e.g., 10"
              required
            />
          </div>

          <div class="form-group">
            <label>Booking Type *</label>
            <select v-model="classData.bookingType" required>
              <option value="open">Open (Students can self-enroll)</option>
              <option value="private">Private (Invite only)</option>
              <option value="admin_only">Admin Only (Admin must add students)</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label>Meeting Link</label>
          <input
            v-model="classData.meetingLink"
            type="url"
            placeholder="https://zoom.us/j/..."
          />
        </div>

        <div class="form-group">
          <label>Description</label>
          <textarea
            v-model="classData.description"
            rows="2"
            placeholder="Brief description of the class..."
          ></textarea>
        </div>

        <div class="form-group">
          <label>Notes</label>
          <textarea
            v-model="classData.notes"
            rows="3"
            placeholder="Any additional information..."
          ></textarea>
        </div>

        <p v-if="error" class="error-message">{{ error }}</p>

        <div class="modal-actions">
          <button type="button" @click="emit('close')" class="btn-cancel">Cancel</button>
          <button type="submit" class="btn-submit" :disabled="processing || !isFormValid">
            {{ processing ? 'Creating...' : 'Create Class' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import WeeklyTimeSlotPicker from '@/components/WeeklyTimeSlotPicker.vue'
import type { ActiveTutor, Subject, Term, CreateClassData } from '@/api/admin'

interface Props {
  tutors: ActiveTutor[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  close: []
  created: []
}>()

// Data for dropdowns
const subjects = ref<Subject[]>([])
const terms = ref<Term[]>([])

// Selected subject ID
const selectedSubjectId = ref<string>('')

// Selected term (either existing ID or '__new__' for new term)
const selectedTermId = ref<string>('')

// New term data
const newTermData = ref({
  name: '',
  startDate: '',
  endDate: '',
})

// Class data
const classData = ref<Omit<CreateClassData, 'subjectId' | 'termId' | 'dayOfWeek' | 'startTime' | 'durationMinutes'>>({
  yearLevel: '',
  tutorId: '',
  maxCapacity: 10,
  bookingType: 'open',
  meetingLink: '',
  description: '',
  notes: '',
})

const timeSlot = ref<{
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
  startTime: string
  durationMinutes: number
} | undefined>(undefined)

const processing = ref(false)
const error = ref('')

// Computed: Get selected subject object
const selectedSubject = computed(() => {
  return subjects.value.find(s => s.id === selectedSubjectId.value)
})

// Load subjects and terms on mount
onMounted(async () => {
  try {
    const { adminApi } = await import('@/api/admin')
    const [subjectsResponse, termsResponse] = await Promise.all([
      adminApi.getAllSubjects(),
      adminApi.getAllTerms(),
    ])
    subjects.value = subjectsResponse.subjects || []
    terms.value = termsResponse.terms || []
  } catch (err) {
    console.error('Failed to load subjects/terms:', err)
  }
})

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const isFormValid = computed(() => {
  const hasValidTerm = selectedTermId.value === '__new__'
    ? (newTermData.value.name && newTermData.value.startDate && newTermData.value.endDate && newTermData.value.startDate < newTermData.value.endDate)
    : !!selectedTermId.value

  return (
    selectedSubjectId.value &&
    hasValidTerm &&
    classData.value.yearLevel &&
    classData.value.tutorId &&
    classData.value.maxCapacity > 0 &&
    timeSlot.value !== undefined
  )
})

const handleSubmit = async () => {
  if (!isFormValid.value || !timeSlot.value) return

  error.value = ''
  processing.value = true

  try {
    const { adminApi } = await import('@/api/admin')

    let termId = selectedTermId.value

    // Create new term if needed
    if (selectedTermId.value === '__new__') {
      const termResponse = await adminApi.createTerm({
        name: newTermData.value.name,
        startDate: newTermData.value.startDate,
        endDate: newTermData.value.endDate,
      })
      termId = termResponse.term.id
      terms.value.push(termResponse.term)
    }

    // Create the class
    const classPayload: CreateClassData = {
      subjectId: selectedSubjectId.value,
      yearLevel: classData.value.yearLevel,
      termId,
      tutorId: classData.value.tutorId,
      dayOfWeek: timeSlot.value.dayOfWeek,
      startTime: timeSlot.value.startTime,
      durationMinutes: timeSlot.value.durationMinutes,
      maxCapacity: classData.value.maxCapacity,
      bookingType: classData.value.bookingType,
      meetingLink: classData.value.meetingLink || undefined,
      description: classData.value.description || undefined,
      notes: classData.value.notes || undefined,
    }

    await adminApi.createClass(classPayload)
    emit('created')
    emit('close')
  } catch (err: any) {
    error.value = err.response?.data?.error || 'Failed to create class'
  } finally {
    processing.value = false
  }
}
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

.modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  max-width: 800px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.modal-header h2 {
  font-size: 24px;
  color: #333;
  margin: 0;
}

.btn-close {
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
}

.btn-close:hover {
  color: #333;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-divider {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 8px 0;
}

.section-divider::before,
.section-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e0e0e0;
}

.section-divider span {
  font-size: 12px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.new-term-fields {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  border: 1px solid #e0e0e0;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #82312d;
}

.error-message {
  color: #f44336;
  font-size: 14px;
  margin: 0;
  padding: 12px;
  background: #ffebee;
  border-radius: 8px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 8px;
}

.btn-cancel,
.btn-submit {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-cancel:hover {
  background: #e0e0e0;
}

.btn-submit {
  background: #82312d;
  color: white;
}

.btn-submit:hover:not(:disabled) {
  background: #6b2825;
}

.btn-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .modal {
    padding: 24px;
  }

  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>