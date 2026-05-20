<template>
  <div class="modal-overlay" @click="emit('close')">
    <div class="modal-content attendance-modal" @click.stop>
      <div class="modal-header">
        <h3>Mark Attendance</h3>
        <button @click="emit('close')" class="btn-close">✕</button>
      </div>

      <div class="modal-body">
        <div class="session-info-header">
          <h4>{{ classGroup.yearLevel }} {{ classGroup.subjectName }}</h4>  <!-- CHANGED: display yearLevel + subjectName -->
          <p>{{ formatSessionDate(session.scheduledAt) }} at {{ formatSessionTime(session.scheduledAt) }}</p>
        </div>

        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Loading attendance...</p>
        </div>

        <div v-else class="attendance-list">
          <div
            v-for="student in students"
            :key="student.id"
            class="attendance-row"
          >
            <div class="student-info">
              <div class="student-avatar">{{ student.name.charAt(0) }}</div>
              <span class="student-name">{{ student.name }}</span>
            </div>
            <div class="attendance-controls">
              <div class="attendance-toggle">
                <button
                  :class="['toggle-btn', 'present', { active: getAttendanceStatus(student.id) === true }]"
                  @click="setAttendance(student.id, true)"
                >
                  <svg viewBox="0 0 20 20" fill="none">
                    <path d="M16 6L8 14L4 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  Present
                </button>
                <button
                  :class="['toggle-btn', 'absent', { active: getAttendanceStatus(student.id) === false }]"
                  @click="setAttendance(student.id, false)"
                >
                  <svg viewBox="0 0 20 20" fill="none">
                    <path d="M6 6L14 14M6 14L14 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                  </svg>
                  Absent
                </button>
              </div>
              <button
                v-if="getAttendanceNotes(student.id) !== undefined"
                @click="openNotesForStudent(student.id)"
                class="btn-notes"
                :class="{ 'has-notes': getAttendanceNotes(student.id) }"
              >
                <svg viewBox="0 0 20 20" fill="none">
                  <path d="M4 4h12v12H4z" stroke="currentColor" stroke-width="1.5"/>
                  <path d="M7 7h6M7 10h6M7 13h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                Notes
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button @click="emit('close')" class="btn-cancel">Cancel</button>
        <button @click="handleSubmit" class="btn-submit" :disabled="submitting || !hasChanges">
          {{ submitting ? 'Saving...' : 'Save Attendance' }}
        </button>
      </div>
    </div>

    <!-- Notes Modal -->
    <div v-if="notesModalStudent" class="sub-modal-overlay" @click="closeNotesModal">
      <div class="sub-modal" @click.stop>
        <h3>Notes for {{ getStudentName(notesModalStudent) }}</h3>
        <textarea
          v-model="tempNotes"
          rows="4"
          placeholder="Add notes about this student's attendance..."
          class="notes-textarea"
        ></textarea>
        <div class="modal-actions">
          <button @click="closeNotesModal" class="btn-cancel">Cancel</button>
          <button @click="saveNotes" class="btn-submit">Save Notes</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { ClassSession, Class } from '@/api/admin'  // CHANGED: CourseOffering → Class

interface Student {
  id: string;
  name: string;
  email: string;
  enrollmentId?: string;
}

interface Props {
  session: ClassSession;
  classGroup: Class;  // CHANGED: CourseOffering → Class
  students: Student[];
  apiMethod: (sessionId: string, attendance: any[]) => Promise<void>;
  getAttendanceMethod: (sessionId: string) => Promise<{ attendance: any[] }>;
}


const props = defineProps<Props>();
const emit = defineEmits<{
  close: [];
  saved: [];
}>();

const loading = ref(true);
const submitting = ref(false);
const attendanceData = ref<Map<string, { attended: boolean; notes: string }>>(new Map());
const originalData = ref<Map<string, { attended: boolean; notes: string }>>(new Map());
const notesModalStudent = ref<string | null>(null);
const tempNotes = ref('');

const hasChanges = computed(() => {
  if (attendanceData.value.size === 0) return false;
  
  for (const [studentId, data] of attendanceData.value.entries()) {
    const original = originalData.value.get(studentId);
    if (!original || original.attended !== data.attended || original.notes !== data.notes) {
      return true;
    }
  }
  return false;
});

onMounted(async () => {
  await loadAttendance();
});

const loadAttendance = async () => {
  loading.value = true;
  try {
    const response = await props.getAttendanceMethod(props.session.id);
    
    // Initialize attendance data for all students
    props.students.forEach(student => {
      const existing = response.attendance.find(a => a.studentId === student.id);
      const data = {
        attended: existing?.attended ?? false, // ✅ CHANGED: Default to absent (false)
        notes: existing?.notes ?? '',
      };
      attendanceData.value.set(student.id, data);
      originalData.value.set(student.id, { ...data });
    });
  } catch (error) {
    console.error('Failed to load attendance:', error);
    // Initialize with defaults
    props.students.forEach(student => {
      const data = { attended: false, notes: '' }; // ✅ CHANGED: Default to absent (false)
      attendanceData.value.set(student.id, data);
      originalData.value.set(student.id, { ...data });
    });
  } finally {
    loading.value = false;
  }
};

const getAttendanceStatus = (studentId: string): boolean | undefined => {
  return attendanceData.value.get(studentId)?.attended;
};

const getAttendanceNotes = (studentId: string): string | undefined => {
  return attendanceData.value.get(studentId)?.notes;
};

const setAttendance = (studentId: string, attended: boolean) => {
  const current = attendanceData.value.get(studentId) || { attended: true, notes: '' };
  attendanceData.value.set(studentId, { ...current, attended });
};

const openNotesForStudent = (studentId: string) => {
  notesModalStudent.value = studentId;
  tempNotes.value = attendanceData.value.get(studentId)?.notes || '';
};

const closeNotesModal = () => {
  notesModalStudent.value = null;
  tempNotes.value = '';
};

const saveNotes = () => {
  if (notesModalStudent.value) {
    const current = attendanceData.value.get(notesModalStudent.value) || { attended: true, notes: '' };
    attendanceData.value.set(notesModalStudent.value, { ...current, notes: tempNotes.value });
  }
  closeNotesModal();
};

const getStudentName = (studentId: string) => {
  return props.students.find(s => s.id === studentId)?.name || '';
};

const handleSubmit = async () => {
  submitting.value = true;
  try {
    const attendance = Array.from(attendanceData.value.entries()).map(([studentId, data]) => {
      const student = props.students.find(s => s.id === studentId);
      
      // ✅ Build attendance record - include enrollmentId if available
      const record: any = {
        studentId,
        attended: data.attended,
        notes: data.notes || undefined,
      };
      
      // ✅ Add enrollmentId for tutor API
      if (student?.enrollmentId) {
        record.enrollmentId = student.enrollmentId;
      }
      
      return record;
    });

    await props.apiMethod(props.session.id, attendance);
    emit('saved');
    emit('close');
  } catch (error: any) {
    alert(error.response?.data?.error || 'Failed to save attendance');
  } finally {
    submitting.value = false;
  }
};

const formatSessionDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatSessionTime = (dateString: string) => {
  return new Date(dateString).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 700px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h3 {
  font-size: 20px;
  font-weight: 600;
  color: #000;
  margin: 0;
}

.btn-close {
  width: 32px;
  height: 32px;
  border: none;
  background: #f5f5f5;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: #666;
  transition: all 0.2s;
}

.btn-close:hover {
  background: #e0e0e0;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.session-info-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.session-info-header h4 {
  font-size: 18px;
  font-weight: 600;
  color: #000;
  margin: 0 0 4px 0;
}

.session-info-header p {
  font-size: 14px;
  color: #727272;
  margin: 0;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  gap: 16px;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f0f0f0;
  border-top-color: #82312d;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state p {
  color: #727272;
  font-size: 14px;
}

.attendance-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.attendance-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #fafafa;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.2s;
}

.attendance-row:hover {
  background: white;
  border-color: #d0d0d0;
}

.student-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.student-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #82312d 0%, #a94442 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
}

.student-name {
  font-size: 14px;
  font-weight: 500;
  color: #000;
}

.attendance-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.attendance-toggle {
  display: flex;
  gap: 8px;
}

.toggle-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border: 1.5px solid #d9d9d9;
  background: white;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.toggle-btn svg {
  width: 16px;
  height: 16px;
}

.toggle-btn:hover:not(.active) {
  background: #f5f5f5;
  border-color: #bbb;
}

.toggle-btn.present.active {
  background: #4caf50;
  color: white;
  border-color: #4caf50;
}

.toggle-btn.absent.active {
  background: #f44336;
  color: white;
  border-color: #f44336;
}

.btn-notes {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  border: 1.5px solid #d9d9d9;
  background: white;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-notes svg {
  width: 14px;
  height: 14px;
}

.btn-notes:hover {
  background: #f5f5f5;
  border-color: #bbb;
}

.btn-notes.has-notes {
  background: #fff3cd;
  border-color: #ffc107;
  color: #856404;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 24px;
  border-top: 1px solid #e0e0e0;
}

.btn-cancel,
.btn-submit {
  padding: 10px 24px;
  border: none;
  border-radius: 8px;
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

/* Sub-modal for notes */
.sub-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
}

.sub-modal {
  background: white;
  border-radius: 12px;
  padding: 24px;
  width: 90%;
  max-width: 500px;
}

.sub-modal h3 {
  font-size: 18px;
  font-weight: 600;
  color: #000;
  margin: 0 0 16px 0;
}

.notes-textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  resize: vertical;
  margin-bottom: 16px;
}

.notes-textarea:focus {
  outline: none;
  border-color: #82312d;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 640px) {
  .attendance-row {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .attendance-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .attendance-toggle {
    width: 100%;
  }

  .toggle-btn {
    flex: 1;
    justify-content: center;
  }
}
</style>