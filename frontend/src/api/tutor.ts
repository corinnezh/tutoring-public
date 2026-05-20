import { apiClient } from './client';

export interface TutorClass {
  class: {
    id: string;
    subjectId: string;
    yearLevel: string;
    termId: string;
    dayOfWeek: string;
    startTime: string;
    durationMinutes: number;
    maxCapacity: number;
    bookingType: string;
    meetingLink?: string;
    description?: string;
    notes?: string;
  };
  subject: {
    id: string;
    name: string;
    pricePerLesson: number;
  };
  term: {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
  };
  enrollmentCount: number;
}

export interface TutorClassDetails {
  class: {
    id: string;
    subjectId: string;
    yearLevel: string;
    termId: string;
    tutorId: string;
    dayOfWeek: string;
    startTime: string;
    durationMinutes: number;
    maxCapacity: number;
    bookingType: string;
    meetingLink?: string;
    description?: string;
    notes?: string;
    subject: {
      id: string;
      name: string;
      pricePerLesson: number;
      trialLessonsAllowed: number;
    };
    term: {
      id: string;
      name: string;
      startDate: string;
      endDate: string;
    };
  };
  sessions: Array<{
    id: string;
    scheduledAt: string;
    durationMinutes: number;
    status: 'scheduled' | 'completed' | 'cancelled';
    meetingLink?: string;
    notes?: string;
  }>;
  enrolledStudents: Array<{
    enrollmentId: string;
    studentId: string;
    id: string;
    name: string;
    email: string;
    isTrialActive: boolean;
    trialLessonsRemaining: number;
    billingStartDate: string | null;
    enrolledAt: string;
  }>;
  pendingStudents: Array<{
    enrollmentId: string;
    studentId: string;
    name: string;
    email: string;
    trialLessonsRemaining: number;
    enrolledAt: string;
  }>;
}

export interface AttendanceRecord {
  attendance: {
    id: string;
    sessionId: string;
    studentId: string;
    enrollmentId: string;
    attended: boolean;
    isMakeup: boolean;
    isTrialLesson: boolean;
    notes: string | null;
  };
  student: {
    id: string;
    name: string;
    email: string;
  };
}

export interface MarkAttendanceData {
  studentId: string;
  enrollmentId: string;  // ✅ REQUIRED, not optional
  attended: boolean;
  notes?: string;
}

export const tutorApi = {
  // Get all classes assigned to the tutor
  async getMyClasses(): Promise<TutorClass[]> {
    const response = await apiClient.get('/tutor/classes');
    return response.data.classes;
  },

  // Get details of a specific class
  async getClassDetails(classId: string): Promise<TutorClassDetails> {
    const response = await apiClient.get(`/tutor/classes/${classId}`);
    return response.data;
  },

  // Update session notes
  async updateSessionNotes(sessionId: string, notes: string) {
    const response = await apiClient.patch(`/tutor/sessions/${sessionId}/notes`, { notes });
    return response.data;
  },

  // Get session attendance
  async getSessionAttendance(sessionId: string): Promise<{ attendance: AttendanceRecord[] }> {
    const response = await apiClient.get(`/tutor/sessions/${sessionId}/attendance`);
    return response.data;
  },

  // Mark attendance for a session
  async markAttendance(sessionId: string, attendance: MarkAttendanceData[]): Promise<void> {
    const response = await apiClient.post(`/tutor/sessions/${sessionId}/attendance`, { attendance });
    return response.data;
  },

  // Approve student enrollment
  async approveEnrollment(enrollmentId: string) {
    const response = await apiClient.post(`/tutor/enrollments/${enrollmentId}/approve`);
    return response.data;
  },

  // Reject student enrollment
  async rejectEnrollment(enrollmentId: string) {
    const response = await apiClient.post(`/tutor/enrollments/${enrollmentId}/reject`);
    return response.data;
  },
};