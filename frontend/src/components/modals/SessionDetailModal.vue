<template>
  <div class="modal-overlay" @click="emit('close')">
    <div class="modal-large" @click.stop>
      <div class="modal-header">
        <div class="header-left">
          <div>
            <h2>Session Details</h2>
            <p class="session-subtitle">{{ formatSessionDate(session.scheduledAt) }} at {{ formatSessionTime(session.scheduledAt) }}</p>
          </div>
          <button @click="initializeEditData" class="btn-edit-header" title="Edit this session">
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M14.5 3.5L16.5 5.5L6 16H4V14L14.5 3.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
            </svg>
            Edit Session
          </button>
        </div>
        <button @click="emit('close')" class="btn-close">✕</button>
      </div>

      <div class="modal-content">
        <!-- Session Info Section -->
        <div class="session-info-section">
          <div class="info-grid">
            <div class="info-item">
              <label>Class</label>
              <span>{{ classGroup.yearLevel }} {{ classGroup.subjectName }}</span>  <!-- CHANGED -->
            </div>
            <div class="info-item">
              <label>Tutor</label>
              <span>{{ tutorName }}</span>
            </div>
            <div class="info-item">
              <label>Duration</label>
              <span>{{ session.durationMinutes }} minutes</span>
            </div>
            <div class="info-item">
              <label>Status</label>
              <span :class="['status-badge', session.status]">{{ session.status }}</span>
            </div>
          </div>

          <div v-if="session.meetingLink" class="meeting-link">
            <label>Meeting Link</label>
            <a :href="session.meetingLink" target="_blank">{{ session.meetingLink }}</a>
          </div>

          <div v-if="session.notes" class="session-notes">
            <label>Notes</label>
            <p>{{ session.notes }}</p>
          </div>
        </div>

        <!-- Two Column Layout -->
        <div class="two-column-layout">
          <!-- Left: Drive Folders -->
          <div class="drive-section">
            <div class="section-header">
              <h3>Drive Folders</h3>
              <button class="btn-add-small" @click="showAddFolder = true">+ Add Folder</button>
            </div>

            <div v-if="driveFolders.length === 0" class="empty-state-small">
              <svg class="empty-icon-small" viewBox="0 0 48 48" fill="none">
                <path d="M6 12L18 6L42 12V36L18 42L6 36V12Z" stroke="#afafaf" stroke-width="2"/>
                <path d="M18 6V42" stroke="#afafaf" stroke-width="2"/>
                <path d="M6 12L42 12" stroke="#afafaf" stroke-width="2"/>
              </svg>
              <p>No drive folders linked yet</p>
            </div>

            <div v-else class="folders-list">
              <div v-for="folder in driveFolders" :key="folder.id" class="folder-item">
                <div class="folder-icon">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M3 7C3 5.89543 3.89543 5 5 5H9L11 7H19C20.1046 7 21 7.89543 21 9V17C21 18.1046 20.1046 19 19 19H5C3.89543 19 3 18.1046 3 17V7Z" fill="#FFA726"/>
                  </svg>
                </div>
                <div class="folder-info">
                  <strong>{{ folder.name }}</strong>
                  <a :href="folder.url" target="_blank" class="folder-link">Open in Drive</a>
                </div>
                <button class="btn-remove-small" @click="removeFolder(folder.id)" title="Remove folder">✕</button>
              </div>
            </div>
          </div>

          <!-- Right: Students -->
          <div class="students-section">
            <div class="section-header">
              <h3>Students ({{ sessionStudents.length }})</h3>
              <button class="btn-add-small" @click="showAddStudent = true">+ Add Student</button>
            </div>

            <div v-if="sessionStudents.length === 0" class="empty-state-small">
              <p>No students added to this session yet</p>
            </div>

            <div v-else class="students-list">
              <div v-for="student in sessionStudents" :key="student.id" class="student-item">
                <div class="student-info">
                  <div class="student-avatar">{{ student.name.charAt(0) }}</div>
                  <div>
                    <strong>{{ student.name }}</strong>
                    <span class="student-email">{{ student.email }}</span>
                  </div>
                </div>
                <button class="btn-remove-small" @click="removeStudent(student.id)" title="Remove from session">✕</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Add Folder Modal -->
      <div v-if="showAddFolder" class="sub-modal-overlay" @click="showAddFolder = false">
        <div class="sub-modal" @click.stop>
          <h3>Add Drive Folder</h3>

          <div class="form-group">
            <label>Folder Name</label>
            <input v-model="folderData.name" type="text" placeholder="e.g., Week 1 Materials" />
          </div>

          <div class="form-group">
            <label>Drive Folder URL</label>
            <input v-model="folderData.url" type="url" placeholder="https://drive.google.com/..." />
          </div>

          <p v-if="folderError" class="error-message">{{ folderError }}</p>

          <div class="modal-actions">
            <button @click="showAddFolder = false" class="btn-cancel">Cancel</button>
            <button @click="handleAddFolder" class="btn-submit" :disabled="!folderData.name || !folderData.url">
              Add Folder
            </button>
          </div>
        </div>
      </div>

      <!-- Add Student Modal -->
      <div v-if="showAddStudent" class="sub-modal-overlay" @click="showAddStudent = false">
        <div class="sub-modal" @click.stop>
          <h3>Add Student to Session</h3>

          <div class="form-group">
            <label>Select Student</label>
            <select v-model="selectedStudentId">
              <option value="">Choose a student...</option>
              <option v-for="student in availableStudents" :key="student.id" :value="student.id">
                {{ student.name }} ({{ student.email }})
              </option>
            </select>
          </div>

          <p v-if="studentError" class="error-message">{{ studentError }}</p>

          <div class="modal-actions">
            <button @click="showAddStudent = false" class="btn-cancel">Cancel</button>
            <button @click="handleAddStudent" class="btn-submit" :disabled="!selectedStudentId">
              Add Student
            </button>
          </div>
        </div>
      </div>

      <!-- Edit Session Modal -->
      <div v-if="showEditSession" class="sub-modal-overlay" @click="showEditSession = false">
        <div class="sub-modal session-edit-modal" @click.stop>
          <h3>Edit Session</h3>
          <p class="modal-description">Changes only affect this specific session</p>

          <DateTimeEditPicker
            v-model="sessionEditData.scheduledAt"
            v-model:duration-minutes="sessionEditData.durationMinutes"
            :original-date-time="originalSessionDateTime"
            :original-duration="originalSessionDuration"
            title="Select New Session Time"
            subtitle="Choose a new date and time for this session"
          />

          <div class="form-group">
            <label>Status</label>
            <select v-model="sessionEditData.status">
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div class="form-group">
            <label>Meeting Link (optional)</label>
            <input
              v-model="sessionEditData.meetingLink"
              type="url"
              placeholder="Override default meeting link for this session"
            />
          </div>

          <div class="form-group">
            <label>Notes (optional)</label>
            <textarea
              v-model="sessionEditData.notes"
              rows="3"
              placeholder="Session-specific notes..."
            ></textarea>
          </div>

          <p v-if="editError" class="error-message">{{ editError }}</p>

          <div class="modal-actions">
            <button @click="showEditSession = false" class="btn-cancel">Cancel</button>
            <button
              @click="handleUpdateSession"
              class="btn-submit"
              :disabled="processing"
            >
              {{ processing ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { adminApi, type ClassSession, type Class } from '@/api/admin'  // CHANGED
import DateTimeEditPicker from '../DateTimeEditPicker.vue'

interface Student {
  id: string
  name: string
  email: string
}

interface DriveFolder {
  id: string
  name: string
  url: string
}

interface Props {
  session: ClassSession
  classGroup: Class  // CHANGED: ClassGroup → Class
  tutorName: string
  allStudents: Student[]
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
  updated: []
}>()

// For now, mock data - these would come from API in the future
const driveFolders = ref<DriveFolder[]>([])
const sessionStudents = ref<Student[]>([...props.allStudents]) // Initially all class students

const showAddFolder = ref(false)
const showAddStudent = ref(false)
const showEditSession = ref(false)
const selectedStudentId = ref('')
const folderError = ref('')
const studentError = ref('')
const editError = ref('')
const processing = ref(false)
const folderData = ref({
  name: '',
  url: '',
})
const sessionEditData = ref({
  scheduledAt: '',
  durationMinutes: 60,
  status: 'scheduled' as 'scheduled' | 'completed' | 'cancelled',
  meetingLink: '',
  notes: '',
})
const originalSessionDateTime = ref<string | null>(null)
const originalSessionDuration = ref<number>(60)

const availableStudents = computed(() => {
  const sessionStudentIds = new Set(sessionStudents.value.map(s => s.id))
  return props.allStudents.filter(s => !sessionStudentIds.has(s.id))
})

const handleAddFolder = () => {
  if (!folderData.value.name || !folderData.value.url) return

  driveFolders.value.push({
    id: Date.now().toString(),
    name: folderData.value.name,
    url: folderData.value.url,
  })

  folderData.value = { name: '', url: '' }
  showAddFolder.value = false
}

const removeFolder = (id: string) => {
  if (!confirm('Remove this folder link?')) return
  driveFolders.value = driveFolders.value.filter(f => f.id !== id)
}

const handleAddStudent = () => {
  if (!selectedStudentId.value) return

  const student = props.allStudents.find(s => s.id === selectedStudentId.value)
  if (student) {
    sessionStudents.value.push(student)
    selectedStudentId.value = ''
    showAddStudent.value = false
  }
}

const removeStudent = (id: string) => {
  if (!confirm('Remove this student from the session?')) return
  sessionStudents.value = sessionStudents.value.filter(s => s.id !== id)
}

const initializeEditData = () => {
  sessionEditData.value = {
    scheduledAt: props.session.scheduledAt,
    durationMinutes: props.session.durationMinutes,
    status: props.session.status,
    meetingLink: props.session.meetingLink || '',
    notes: props.session.notes || '',
  }
  originalSessionDateTime.value = props.session.scheduledAt
  originalSessionDuration.value = props.session.durationMinutes
  showEditSession.value = true
}

const handleUpdateSession = async () => {
  editError.value = ''
  processing.value = true

  try {
    await adminApi.updateSession(props.session.id, {
      scheduledAt: sessionEditData.value.scheduledAt,
      durationMinutes: sessionEditData.value.durationMinutes,
      status: sessionEditData.value.status,
      meetingLink: sessionEditData.value.meetingLink || undefined,
      notes: sessionEditData.value.notes || undefined,
    })

    showEditSession.value = false
    emit('updated')
  } catch (error: any) {
    editError.value = error.response?.data?.error || 'Failed to update session'
  } finally {
    processing.value = false
  }
}

const formatSessionDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

const formatSessionTime = (dateString: string) => {
  return new Date(dateString).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.modal-large {
  background: white;
  border-radius: 16px;
  padding: 32px;
  max-width: 1200px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #e0e0e0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.modal-header h2 {
  font-size: 28px;
  color: #333;
  margin: 0 0 4px 0;
}

.session-subtitle {
  font-size: 14px;
  color: #727272;
  margin: 0;
}

.btn-edit-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: #82312d;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-edit-header:hover {
  background: #6b2825;
  transform: translateY(-1px);
}

.btn-edit-header svg {
  width: 14px;
  height: 14px;
}

.btn-close {
  background: none;
  border: none;
  font-size: 28px;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 36px;
  height: 36px;
}

.btn-close:hover {
  color: #333;
}

.modal-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.session-info-section {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-item label {
  font-size: 12px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-item span {
  font-size: 15px;
  color: #333;
  font-weight: 500;
}

.meeting-link,
.session-notes {
  margin-top: 12px;
}

.meeting-link label,
.session-notes label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.meeting-link a {
  color: #82312d;
  text-decoration: none;
  font-size: 14px;
}

.meeting-link a:hover {
  text-decoration: underline;
}

.session-notes p {
  margin: 0;
  color: #555;
  line-height: 1.5;
}

.two-column-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.drive-section,
.students-section {
  display: flex;
  flex-direction: column;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h3 {
  font-size: 18px;
  color: #333;
  margin: 0;
}

.btn-add-small {
  padding: 8px 16px;
  background: #82312d;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-add-small:hover {
  background: #6b2825;
}

.empty-state-small {
  text-align: center;
  padding: 40px 20px;
  color: #999;
  background: #fafafa;
  border-radius: 8px;
  border: 1px dashed #e0e0e0;
}

.empty-icon-small {
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
}

.empty-state-small p {
  margin: 0;
  font-size: 14px;
}

.folders-list,
.students-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.folder-item,
.student-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.2s;
}

.folder-item:hover,
.student-item:hover {
  border-color: #82312d;
}

.folder-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.folder-icon svg {
  width: 32px;
  height: 32px;
}

.folder-info {
  flex: 1;
  margin-left: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.folder-info strong {
  font-size: 14px;
  color: #333;
}

.folder-link {
  font-size: 12px;
  color: #82312d;
  text-decoration: none;
}

.folder-link:hover {
  text-decoration: underline;
}

.student-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.student-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #82312d 0%, #a94442 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 700;
}

.student-info strong {
  display: block;
  font-size: 14px;
  color: #333;
}

.student-email {
  display: block;
  font-size: 12px;
  color: #666;
}

.btn-remove-small {
  background: #ffebee;
  border: none;
  color: #f44336;
  font-size: 14px;
  cursor: pointer;
  padding: 6px 10px;
  border-radius: 4px;
  transition: all 0.2s;
}

.btn-remove-small:hover {
  background: #f44336;
  color: white;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.scheduled {
  background: #e3f2fd;
  color: #1976d2;
}

.status-badge.completed {
  background: #e8f5e9;
  color: #4caf50;
}

.status-badge.cancelled {
  background: #ffebee;
  color: #f44336;
}

.sub-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
}

.sub-modal {
  background: white;
  border-radius: 12px;
  padding: 24px;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
}

.sub-modal h3 {
  font-size: 20px;
  color: #333;
  margin: 0 0 8px 0;
}

.modal-description {
  font-size: 13px;
  color: #727272;
  margin: 0 0 20px 0;
  font-style: italic;
}

.session-edit-modal {
  max-width: 800px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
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
  margin: 12px 0;
  padding: 10px;
  background: #ffebee;
  border-radius: 6px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 20px;
}

.btn-cancel,
.btn-submit {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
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

@media (max-width: 968px) {
  .two-column-layout {
    grid-template-columns: 1fr;
  }

  .info-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 640px) {
  .modal-large {
    padding: 20px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
