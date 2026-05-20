<template>
  <div class="page-container">
    <!-- Page Header -->
    <div class="page-header">
      <button @click="goBack" class="btn-back">
        <svg viewBox="0 0 20 20" fill="none">
          <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        Back
      </button>
      <div class="header-content">
        <div>
          <h1 class="page-title">{{ classGroup?.yearLevel }} {{ classGroup?.subject?.name || classGroup?.subjectName || 'Class Details' }}</h1>
          <p class="page-subtitle">View and manage class information</p>
        </div>
        <button v-if="classGroup" @click="showEditClassGroup = true" class="btn-edit-header" title="Edit class schedule">
          <svg viewBox="0 0 20 20" fill="none">
            <path d="M14.5 3.5L16.5 5.5L6 16H4V14L14.5 3.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
          </svg>
          Edit Schedule
        </button>
      </div>
    </div>

    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <span>Loading class details...</span>
    </div>

    <div v-else-if="error" class="error-state">
      <p>{{ error }}</p>
      <button @click="loadClassDetails" class="btn-retry">Retry</button>
    </div>

    <div v-else-if="classGroup" class="page-content">
      <!-- Class Info Section -->
      <div class="class-info-section">
        <div class="info-grid">
          <div class="info-item">
            <label>Subject</label>
            <span>{{ classGroup.subject?.name || classGroup.subjectName || 'N/A' }}</span>
          </div>
          <div class="info-item">
            <label>Year Level</label>
            <span>{{ classGroup.yearLevel || 'N/A' }}</span>
          </div>
          <div class="info-item">
            <label>Tutor</label>
            <span>{{ tutorName }}</span>
          </div>
          <div class="info-item">
            <label>Schedule</label>
            <span>{{ formatDayOfWeek(classGroup.dayOfWeek) }}s at {{ classGroup.startTime }}</span>
          </div>
          <div class="info-item">
            <label>Duration</label>
            <span>{{ classGroup.durationMinutes }} minutes</span>
          </div>
          <div class="info-item">
            <label>Term</label>
            <span>{{ classGroup.term?.name || classGroup.termName || 'N/A' }}</span>
          </div>
          <div class="info-item">
            <label>Term Dates</label>
            <span>{{ formatDate(classGroup.term?.startDate) }} - {{ formatDate(classGroup.term?.endDate) }}</span>
          </div>
          <div class="info-item">
            <label>Capacity</label>
            <span>{{ enrollments.length }} / {{ classGroup.maxCapacity }} students</span>
          </div>
          <div class="info-item">
            <label>Booking Type</label>
            <span>{{ formatBookingType(classGroup.bookingType) }}</span>
          </div>
          <div class="info-item">
            <label>Trial Lessons</label>
            <span>{{ classGroup.subject?.trialLessonsAllowed || 0 }} allowed</span>
          </div>
          <div v-if="classGroup.meetingLink" class="info-item full-width">
            <label>Meeting Link</label>
            <a :href="classGroup.meetingLink" target="_blank" class="meeting-link">{{ classGroup.meetingLink }}</a>
          </div>
        </div>

        <div v-if="classGroup.description" class="description">
          <label>Class Description</label>
          <p>{{ classGroup.description }}</p>
        </div>

        <div v-if="classGroup.notes" class="description">
          <label>Notes</label>
          <p>{{ classGroup.notes }}</p>
        </div>
      </div>

      <!-- Two Column Layout -->
      <div class="two-column-layout">
        <!-- Left: Sessions Schedule -->
        <div class="sessions-section">
          <div class="section-header">
            <h3>Class Schedule ({{ sessions.length }} sessions)</h3>
          </div>

          <div class="sessions-list">
            <div
              v-for="session in sessions"
              :key="session.id"
              :class="['session-item', session.status]"
              @click="viewSession(session)"
              style="cursor: pointer;"
            >
              <div class="session-date">
                <strong>{{ formatSessionDate(session.scheduledAt) }}</strong>
                <span class="session-time">{{ formatSessionTime(session.scheduledAt) }}</span>
              </div>
              <div class="session-info">
                <span class="session-duration">{{ session.durationMinutes }}min</span>
                <span :class="['status-badge', session.status]">
                  {{ session.status }}
                </span>
                <button
                  v-if="canMarkAttendance(session)"
                  @click.stop="openAttendanceModal(session)"
                  class="btn-attendance-small"
                  title="Mark attendance"
                >
                  <svg viewBox="0 0 20 20" fill="none">
                    <path d="M16 6L8 14L4 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Students -->
        <div class="students-section">
          <!-- Pending Enrollments -->
          <div v-if="pendingEnrollments.length > 0" class="pending-section">
            <div class="section-header">
              <h3>Pending Approval ({{ pendingEnrollments.length }})</h3>
            </div>
            <div class="students-list pending-list">
              <div
                v-for="enrollment in pendingEnrollments"
                :key="enrollment.id"
                class="student-item pending-item"
              >
                <div class="student-info">
                  <div class="student-avatar pending">{{ enrollment.studentName.charAt(0) }}</div>
                  <div>
                    <strong>{{ enrollment.studentName }}</strong>
                    <span class="student-email">{{ enrollment.studentEmail }}</span>
                  </div>
                </div>
                <div class="approval-actions">
                  <button
                    class="btn-approve"
                    @click="approveEnrollment(enrollment)"
                    title="Approve enrollment"
                    :disabled="processing"
                  >
                    ✓
                  </button>
                  <button
                    class="btn-reject"
                    @click="rejectEnrollment(enrollment)"
                    title="Reject enrollment"
                    :disabled="processing"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Active Students -->
          <div class="section-header">
            <h3>Enrolled Students</h3>
            <button
              v-if="enrollments.length < classGroup.maxCapacity"
              @click="showAddStudent = true"
              class="btn-add-small"
            >
              + Add Student
            </button>
          </div>

          <div v-if="enrollments.length === 0" class="empty-state-small">
            <p>No students enrolled yet</p>
          </div>

          <div v-else class="students-list">
            <div
              v-for="enrollment in enrollments"
              :key="enrollment.id"
              class="student-item"
            >
              <div class="student-info">
                <div class="student-avatar">{{ enrollment.studentName.charAt(0) }}</div>
                <div>
                  <strong>{{ enrollment.studentName }}</strong>
                  <span class="student-email">{{ enrollment.studentEmail }}</span>
                </div>
              </div>
              <button
                class="btn-remove"
                @click="removeStudent(enrollment)"
                title="Remove student from class"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Student Modal -->
    <div v-if="showAddStudent" class="sub-modal-overlay" @click="showAddStudent = false">
      <div class="sub-modal" @click.stop>
        <h3>Add Student to Class</h3>

        <div class="form-group">
          <label>Select Student</label>
          <select v-model="selectedStudentId">
            <option value="">Choose a student...</option>
            <option
              v-for="student in availableStudents"
              :key="student.id"
              :value="student.id"
            >
              {{ student.name }} ({{ student.email }})
            </option>
          </select>
        </div>

        <p v-if="addError" class="error-message">{{ addError }}</p>

        <div class="modal-actions">
          <button @click="showAddStudent = false" class="btn-cancel">Cancel</button>
          <button
            @click="handleAddStudent"
            class="btn-submit"
            :disabled="!selectedStudentId || processing"
          >
            {{ processing ? 'Adding...' : 'Add Student' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Session Detail Modal -->
    <SessionDetailModal
      v-if="viewingSession"
      :session="viewingSession"
      :class-group="classGroup!"
      :tutor-name="tutorName"
      :all-students="allStudents"
      @close="viewingSession = null"
      @updated="handleSessionUpdated"
    />

    <!-- Attendance Modal -->
    <AttendanceModal
      v-if="showAttendanceModal && attendanceSession && classGroup"
      :session="attendanceSession"
      :class-group="classGroup"
      :students="allStudents" 
      :api-method="adminApi.markAttendance"
      :get-attendance-method="adminApi.getSessionAttendance"
      @close="closeAttendanceModal"
      @saved="handleAttendanceSaved"
    />

    <!-- Edit Class Group Modal -->
    <div v-if="showEditClassGroup" class="sub-modal-overlay" @click="showEditClassGroup = false">
      <div class="sub-modal large-modal time-edit-modal" @click.stop>
        <h3>Edit Course Offering</h3>
        <p class="modal-description">Changes will affect all future sessions</p>

        <TimeEditPicker
          v-model="classEditTimeData"
          :original-time="originalClassTime"
          title="Select New Class Time"
          subtitle="Click and drag to select the new weekly time slot for your class"
        />

        <div class="form-row">
          <div class="form-group">
            <label>Tutor</label>
            <select v-model="classEditData.tutorId">
              <option value="">Select a tutor</option>
              <option
                v-for="tutor in activeTutors"
                :key="tutor.id"
                :value="tutor.id"
              >
                {{ tutor.name }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label>Maximum Capacity</label>
            <input
              v-model.number="classEditData.maxCapacity"
              type="number"
              min="1"
              max="50"
              placeholder="e.g., 10"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Booking Type</label>
            <select v-model="classEditData.bookingType">
              <option value="open">Open (Students can self-enroll)</option>
              <option value="private">Private (Invite only)</option>
              <option value="admin_only">Admin Only</option>
            </select>
          </div>

          <div class="form-group">
            <label>Meeting Link</label>
            <input
              v-model="classEditData.meetingLink"
              type="url"
              placeholder="https://zoom.us/j/..."
            />
          </div>
        </div>

        <div class="form-group">
          <label>Notes (optional)</label>
          <textarea
            v-model="classEditData.notes"
            rows="3"
            placeholder="Additional notes for this offering..."
          ></textarea>
        </div>

        <p v-if="classEditError" class="error-message">{{ classEditError }}</p>

        <div class="modal-actions">
          <button @click="showEditClassGroup = false" class="btn-cancel">Cancel</button>
          <button
            @click="handleUpdateClassGroup"
            class="btn-submit"
            :disabled="processing"
          >
            {{ processing ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { adminApi, type Class, type ClassSession, type Enrollment, type Student } from '@/api/admin'
import SessionDetailModal from '@/components/modals/SessionDetailModal.vue'
import TimeEditPicker from '@/components/TimeEditPicker.vue'
import AttendanceModal from '@/components/modals/AttendanceModal.vue'

interface Props {
  allStudents?: Student[]
  activeTutors?: any[]
}

const props = withDefaults(defineProps<Props>(), {
  allStudents: () => [],
  activeTutors: () => []
})
const route = useRoute()
const router = useRouter()

const loading = ref(true)
const processing = ref(false)
const error = ref('')
const classGroup = ref<Class | null>(null)
const sessions = ref<ClassSession[]>([])
const enrollments = ref<Enrollment[]>([])
const pendingEnrollments = ref<Enrollment[]>([])
const showAddStudent = ref(false)
const selectedStudentId = ref('')
const addError = ref('')
const classEditError = ref('')
const showEditClassGroup = ref(false)
const viewingSession = ref<ClassSession | null>(null)
const showAttendanceModal = ref(false)
const attendanceSession = ref<ClassSession | null>(null)

const classEditData = ref({
  tutorId: '',
  maxCapacity: 10,
  bookingType: 'open' as 'open' | 'private' | 'admin_only',
  meetingLink: '',
  notes: '',
})
const classEditTimeData = ref({
  dayOfWeek: 'monday' as 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday',
  startTime: '09:00',
  durationMinutes: 60,
})
const originalClassTime = ref<{
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday',
  startTime: string,
  durationMinutes: number
} | null>(null)

const classGroupId = computed(() => route.params.id as string)

const tutorName = computed(() => {
  if (!classGroup.value) return ''
  return classGroup.value.tutorName || 'Unknown Tutor'
})

const availableStudents = computed(() => {
  if (!props.allStudents || !Array.isArray(props.allStudents)) {
    return []
  }
  const enrolledIds = new Set(enrollments.value.map(e => e.studentId))
  return props.allStudents.filter(s => !enrolledIds.has(s.id))
})

const allStudents = computed(() => {
  if (!enrollments.value || !Array.isArray(enrollments.value)) {
    return []
  }
  return enrollments.value.map(e => ({
    id: e.studentId,
    name: e.studentName,
    email: e.studentEmail,
    enrollmentId: e.id
  }))
})

// Add method to check if attendance can be marked
const canMarkAttendance = (session: ClassSession) => {
  if (session.status === 'cancelled') return false
  const sessionDate = new Date(session.scheduledAt)
  const now = new Date()
  // Can mark attendance for sessions that have started
  return sessionDate <= now
}

// Add method to open attendance modal
const openAttendanceModal = (session: ClassSession) => {
  attendanceSession.value = session
  showAttendanceModal.value = true
}

const closeAttendanceModal = () => {
  showAttendanceModal.value = false
  attendanceSession.value = null
}

const handleAttendanceSaved = async () => {
  await loadClassDetails()
}

onMounted(async () => {
  await loadClassDetails()
})

const goBack = () => {
  router.push('/admin/classes')
}

const loadClassDetails = async () => {
  loading.value = true
  error.value = ''
  try {
    const data = await adminApi.getClass(classGroupId.value)
    
    classGroup.value = data.classGroup
    sessions.value = data.sessions || []
    enrollments.value = data.enrollments || []
    pendingEnrollments.value = data.pendingEnrollments || []

    // Initialize class edit data
    if (data.classGroup) {
      classEditData.value = {
        tutorId: data.classGroup.tutorId,
        maxCapacity: data.classGroup.maxCapacity,
        bookingType: data.classGroup.bookingType,
        meetingLink: data.classGroup.meetingLink || '',
        notes: data.classGroup.notes || '',
      }
      classEditTimeData.value = {
        dayOfWeek: data.classGroup.dayOfWeek,
        startTime: data.classGroup.startTime,
        durationMinutes: data.classGroup.durationMinutes,
      }
      originalClassTime.value = {
        dayOfWeek: data.classGroup.dayOfWeek,
        startTime: data.classGroup.startTime,
        durationMinutes: data.classGroup.durationMinutes,
      }
    } else {
    }
  } catch (err: any) {
    error.value = err.response?.data?.error || err.message || 'Failed to load class details'
  } finally {
    loading.value = false
  }
}

const viewSession = (session: ClassSession) => {
  viewingSession.value = session
}

const handleSessionUpdated = async () => {
  await loadClassDetails()
}

const handleUpdateClassGroup = async () => {
  if (!classGroup.value) return

  classEditError.value = ''
  processing.value = true

  try {
    await adminApi.updateClass(classGroup.value.id, {
      tutorId: classEditData.value.tutorId,
      dayOfWeek: classEditTimeData.value.dayOfWeek,
      startTime: classEditTimeData.value.startTime,
      durationMinutes: classEditTimeData.value.durationMinutes,
      maxCapacity: classEditData.value.maxCapacity,
      bookingType: classEditData.value.bookingType,
      meetingLink: classEditData.value.meetingLink || undefined,
      notes: classEditData.value.notes || undefined,
    })

    await loadClassDetails()
    showEditClassGroup.value = false
  } catch (error: any) {
    classEditError.value = error.response?.data?.error || 'Failed to update class schedule'
  } finally {
    processing.value = false
  }
}

const handleAddStudent = async () => {
  if (!selectedStudentId.value || !classGroup.value) return

  addError.value = ''
  processing.value = true

  try {
    await adminApi.enrollStudent(classGroup.value.id, selectedStudentId.value)
    await loadClassDetails()
    showAddStudent.value = false
    selectedStudentId.value = ''
  } catch (error: any) {
    addError.value = error.response?.data?.error || 'Failed to add student'
  } finally {
    processing.value = false
  }
}

const removeStudent = async (enrollment: Enrollment) => {
  if (!classGroup.value) return
  if (!confirm(`Remove ${enrollment.studentName} from this class?`)) return

  processing.value = true
  try {
    await adminApi.removeStudent(classGroup.value.id, enrollment.id)
    await loadClassDetails()
  } catch (error: any) {
    alert(error.response?.data?.error || 'Failed to remove student')
  } finally {
    processing.value = false
  }
}

const approveEnrollment = async (enrollment: Enrollment) => {
  if (!classGroup.value) return

  processing.value = true
  try {
    await adminApi.approveEnrollment(classGroup.value.id, enrollment.id)
    await loadClassDetails()
  } catch (error: any) {
    alert(error.response?.data?.error || 'Failed to approve enrollment')
  } finally {
    processing.value = false
  }
}

const rejectEnrollment = async (enrollment: Enrollment) => {
  if (!classGroup.value) return
  if (!confirm(`Reject enrollment request from ${enrollment.studentName}?`)) return

  processing.value = true
  try {
    await adminApi.rejectEnrollment(classGroup.value.id, enrollment.id)
    await loadClassDetails()
  } catch (error: any) {
    alert(error.response?.data?.error || 'Failed to reject enrollment')
  } finally {
    processing.value = false
  }
}

const formatDate = (dateString: string | undefined | null) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const formatSessionDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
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

const formatDayOfWeek = (day: string) => {
  const days: Record<string, string> = {
    monday: 'Monday',
    tuesday: 'Tuesday',
    wednesday: 'Wednesday',
    thursday: 'Thursday',
    friday: 'Friday',
    saturday: 'Saturday',
    sunday: 'Sunday',
  }
  return days[day] || day
}

const formatBookingType = (type: string) => {
  const types: Record<string, string> = {
    open: 'Open Enrollment',
    private: 'Private / Invite Only',
    admin_only: 'Admin Only',
  }
  return types[type] || type
}

function formatPrice(priceInCents: number | undefined): string {
  if (!priceInCents) return '0.00'
  return (priceInCents / 100).toFixed(2)
}

</script>

<style scoped>
.page-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px 32px;
}

.page-header {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 32px;
}

.btn-back {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: white;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  cursor: pointer;
  transition: all 0.2s;
  width: fit-content;
}

.btn-back:hover {
  background: #f8f9fa;
  border-color: #d0d0d0;
}

.btn-back svg {
  width: 16px;
  height: 16px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.btn-edit-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  background: #82312d;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-edit-header:hover {
  background: #6b2825;
}

.btn-edit-header svg {
  width: 16px;
  height: 16px;
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #727272;
  gap: 16px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e4e4e4;
  border-top-color: #82312d;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-state {
  text-align: center;
  padding: 60px 20px;
  color: #f44336;
}

.error-state p {
  margin: 0 0 16px 0;
  font-size: 16px;
}

.btn-retry {
  padding: 10px 20px;
  background: #82312d;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.btn-retry:hover {
  background: #6b2825;
}

.page-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.class-info-section {
  background: white;
  padding: 24px;
  border-radius: 8px;
  border: 1px solid #e4e4e4;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-item label {
  font-size: 12px;
  font-weight: 600;
  color: #727272;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-item span {
  font-size: 15px;
  color: #000;
  font-weight: 500;
}

.description {
  margin-top: 12px;
}

.description label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #727272;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.description p {
  margin: 0;
  color: #333;
  line-height: 1.6;
}

.two-column-layout {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 24px;
}

.sessions-section,
.students-section {
  display: flex;
  flex-direction: column;
  background: white;
  padding: 24px;
  border-radius: 8px;
  border: 1px solid #e4e4e4;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  font-size: 18px;
  color: #000;
  margin: 0;
  font-weight: 600;
}

.btn-add-small {
  padding: 8px 16px;
  background: #82312d;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-add-small:hover {
  background: #6b2825;
}

.sessions-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 600px;
  overflow-y: auto;
  padding-right: 8px;
}

.session-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  background: #fafafa;
  border: 1px solid #e4e4e4;
  border-radius: 6px;
  transition: all 0.2s;
}

.session-item:hover {
  border-color: #82312d;
  background: white;
  transform: translateX(4px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.session-item.cancelled {
  opacity: 0.6;
  background: #f5f5f5;
}

.session-item.completed {
  background: rgba(131, 50, 46, 0.1);
  border-color: #83322E;
}

.session-date {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}

.session-date strong {
  font-size: 14px;
  color: #000;
}

.session-time {
  font-size: 12px;
  color: #727272;
}

.session-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.session-duration {
  font-size: 13px;
  color: #727272;
}

.pending-section {
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e4e4e4;
}

.pending-list {
  background: #fff9f0;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #ffe0b2;
}

.pending-item {
  background: white !important;
  border-color: #ff9800 !important;
}

.student-avatar.pending {
  background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
}

.approval-actions {
  display: flex;
  gap: 8px;
}

.btn-approve {
  background: #83322E;
  border: none;
  color: white;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 4px;
  transition: all 0.2s;
}

.btn-approve:hover:not(:disabled) {
  background: #388e3c;
}

.btn-approve:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-reject {
  background: #f44336;
  border: none;
  color: white;
  font-size: 16px;
  cursor: pointer;
  padding: 6px 10px;
  border-radius: 4px;
  transition: all 0.2s;
}

.btn-reject:hover:not(:disabled) {
  background: #d32f2f;
}

.btn-reject:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.students-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.student-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  background: #fafafa;
  border: 1px solid #e4e4e4;
  border-radius: 6px;
  transition: all 0.2s;
}

.student-item:hover {
  border-color: #82312d;
  background: white;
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
  color: #000;
}

.student-email {
  display: block;
  font-size: 12px;
  color: #727272;
}

.btn-remove {
  background: #ffebee;
  border: none;
  color: #f44336;
  font-size: 16px;
  cursor: pointer;
  padding: 6px 10px;
  border-radius: 4px;
  transition: all 0.2s;
}

.btn-remove:hover {
  background: #f44336;
  color: white;
}

.empty-state-small {
  text-align: center;
  padding: 40px 20px;
  color: #999;
  background: #fafafa;
  border-radius: 6px;
  border: 1px dashed #e0e0e0;
}

.status-badge {
  padding: 4px 10px;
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
  background: rgba(131, 50, 46, 0.1);
  color: #83322E;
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
  z-index: 2000;
}

.sub-modal {
  background: white;
  border-radius: 8px;
  padding: 24px;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
}

.sub-modal h3 {
  font-size: 20px;
  color: #000;
  margin: 0 0 8px 0;
}

.modal-description {
  font-size: 13px;
  color: #727272;
  margin: 0 0 20px 0;
  font-style: italic;
}

.large-modal {
  max-width: 600px;
}

.time-edit-modal {
  max-width: 900px;
}

.form-group {
  margin-bottom: 16px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 0;
}

.form-row .form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #000;
  margin-bottom: 8px;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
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
  padding: 10px 12px;
  background: #ffebee;
  border-radius: 4px;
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
  border-radius: 4px;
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

.btn-attendance-small {
  padding: 6px 8px;
  background: #83322E;
  border: none;
  border-radius: 4px;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.btn-attendance-small:hover {
  background: #388e3c;
}

.btn-attendance-small svg {
  width: 14px;
  height: 14px;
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
  .page-header {
    margin-bottom: 24px;
  }

  .page-title {
    font-size: 24px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .class-info-section,
  .sessions-section,
  .students-section {
    padding: 16px;
  }
}
</style>
