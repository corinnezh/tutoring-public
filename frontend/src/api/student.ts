import { apiClient } from './client';

export interface AvailableClass {
  id: string;
  subjectId: string;
  subjectName: string;
  yearLevel: string;
  description?: string;
  pricePerLesson: number;
  tutorId: string;
  tutorName: string;
  termId: string;
  termName: string;
  termStartDate: string;
  termEndDate: string;
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  startTime: string;
  durationMinutes: number;
  maxCapacity: number;
  bookingType: string;
  enrollmentCount: number;
  enrollmentStatus: 'pending' | 'active' | null;
  isTrialActive?: boolean;  // ✅ CHANGED: Made optional
  trialLessonsRemaining?: number;  // ✅ CHANGED: Made optional
}

export interface EnrolledClass {
  enrollmentId: string;
  classId: string;
  subjectId: string;
  subjectName: string;
  yearLevel: string;
  description?: string;
  pricePerLesson: number;
  tutorId: string;
  tutorName: string;
  termId: string;
  termName: string;
  termStartDate: string;
  termEndDate: string;
  dayOfWeek: string;
  startTime: string;
  durationMinutes: number;
  maxCapacity: number;
  meetingLink?: string;
  enrollmentStatus: string;
  isTrialActive: boolean;
  trialLessonsRemaining: number;
  billingStartDate: string | null;
  enrolledAt: string;
}

export interface ClassDetails {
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
    meetingLink?: string;
    description?: string;
    notes?: string;
    subject: {
      id: string;
      name: string;
      pricePerLesson: number;
      trialLessonsAllowed: number;
    };
    tutor: {
      id: string;
      user: {
        id: string;
        name: string;
        email: string;
      };
    };
    term: {
      id: string;
      name: string;
      startDate: string;
      endDate: string;
    };
  };
  enrollment: {
    id: string;
    enrollmentStatus: string;
    isTrialActive: boolean;
    trialLessonsRemaining: number;
    billingStartDate: string | null;
  } | null;  // ✅ CHANGED: Made nullable for non-enrolled users
  sessions: Array<{
    id: string;
    scheduledAt: string;
    durationMinutes: number;
    status: 'scheduled' | 'completed' | 'cancelled';
    meetingLink?: string;
    notes?: string;
  }>;
}

export const studentApi = {
  async getAvailableClasses(): Promise<AvailableClass[]> {
    const response = await apiClient.get('/student/classes/available');
    return response.data.classes || [];
  },

  async requestEnrollment(classId: string) {
    const response = await apiClient.post(`/student/classes/${classId}/enroll`);
    return response.data;
  },

  async getEnrolledClasses(): Promise<EnrolledClass[]> {
    const response = await apiClient.get('/student/classes/enrolled');
    return response.data.classes || [];
  },

  async getClassDetails(classId: string): Promise<ClassDetails> {
    const response = await apiClient.get(`/student/classes/${classId}`);
    return response.data;
  },
};