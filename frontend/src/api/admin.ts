import { apiClient } from './client';

export interface Tutor {
  id: string;
  email: string;
  name: string;
  role: string;
  tutorStatus: 'pending' | 'active' | 'rejected' | 'suspended';
  isEmailVerified: boolean;
  createdAt: string;
}

export interface ActiveTutor {
  id: string;  
  userId: string;    
  email: string;
  name: string;
}

export interface Student {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'tutor' | 'admin';
  isEmailVerified: boolean;
  profileComplete: boolean;
  stripeCustomerId?: string | null;
  createdAt: string;
  updatedAt: string;
  enrolledClassesCount?: number;
  notes?: string;
}

export interface StudentEnrollment {
  id: string;
  classId: string;
  enrollmentStatus: 'active' | 'dropped' | 'completed' | 'pending';
  isTrialActive: boolean;
  trialLessonsRemaining: number;
  billingStartDate: string | null;
  enrolledAt: string;
}

export interface StudentDetails {
  id: string;
  email: string;
  name: string;
  role?: 'student' | 'tutor' | 'admin';
  isEmailVerified?: boolean;
  profileComplete?: boolean;
  stripeCustomerId?: string | null;
  createdAt?: string;
  updatedAt?: string;
  notes?: string;
  enrollments?: StudentEnrollment[];
}


// In your admin API types file
export interface Subject {
  id: string
  name: 'Physics' | 'Chemistry'
  year11TermPrice: number  // in cents (e.g., 74000 for $740)
  year12TermPrice: number  // in cents (e.g., 89000 for $890)
  trialLessonsAllowed: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Term {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}
export interface Class {  // ✅ NEW - replaces CourseOffering
  id: string;
  subjectId: string;
  subjectName?: string;
  yearLevel: string;
  termId: string;
  termName?: string;
  tutorId: string;
  tutorName?: string;
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  startTime: string;
  durationMinutes: number;
  maxCapacity: number;
  bookingType: 'open' | 'private' | 'admin_only';
  meetingLink?: string;
  description?: string;
  notes?: string;
  createdAt: string;
  enrollmentCount?: number;
  subject?: Subject;
  term?: Term;
}

export interface ClassSession {
  id: string;
  classId: string;
  scheduledAt: string;
  durationMinutes: number;
  status: 'scheduled' | 'completed' | 'cancelled';
  meetingLink?: string;
  notes?: string;
  // REMOVED: isBillable
}

export interface Enrollment {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  enrollmentStatus: 'pending' | 'active' | 'dropped' | 'completed';
  isTrialActive: boolean;
  trialLessonsRemaining: number;
  billingStartDate: string | null;
  enrolledAt: string;
}

export interface CreateSubjectData {
  name: string;
  year11TermPrice: number;
  year12TermPrice: number;
  trialLessonsAllowed?: number;
}

export interface CreateClassData {
  subjectId: string;
  yearLevel: string;
  termId: string;
  tutorId: string;
  dayOfWeek: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  startTime: string;
  durationMinutes: number;
  maxCapacity: number;
  bookingType?: 'open' | 'private' | 'admin_only';
  meetingLink?: string;
  description?: string;
  notes?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  attended: boolean;
  isMakeup: boolean;
  isTrialLesson: boolean;
  notes: string | null;
}

export interface MarkAttendanceData {
  studentId: string;
  attended: boolean;
  notes?: string;
}

export interface PendingEnrollment {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  classId: string;
  subjectName: string;
  yearLevel: string;  
  dayOfWeek: string;
  startTime: string;
  enrolledAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  studentId: string;
  termId: string;
  subtotal: number;
  tax: number;
  total: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  stripeInvoiceId: string | null;
  issuedAt: string | null;
  dueDate: string;
  paidAt: string | null;
  createdAt: string;
}

export interface BillingCycle {
  id: string;
  termId: string;
  invoiceGenerationDate: string;  // ✅ Removed name, cycleNumber, startDate, endDate
  paymentDueDate: string;
  isProcessed: boolean;
}

export const adminApi = {
  // Tutor Management
  async getPendingTutors() {
    const response = await apiClient.get('/admin/tutors/pending');
    return response.data;
  },

  async getAllTutors(status?: string) {
    const response = await apiClient.get('/admin/tutors', {
      params: status ? { status } : {},
    });
    return response.data;
  },

  async approveTutor(tutorId: string) {
    const response = await apiClient.post(`/admin/tutors/${tutorId}/approve`);
    return response.data;
  },

  async rejectTutor(tutorId: string) {
    const response = await apiClient.post(`/admin/tutors/${tutorId}/reject`);
    return response.data;
  },

  async updateTutor(tutorId: string, updates: {
    name?: string;
    email?: string;
    isEmailVerified?: boolean;
    tutorStatus?: 'pending' | 'active' | 'rejected' | 'suspended';
  }) {
    const response = await apiClient.patch(`/admin/tutors/${tutorId}`, updates);
    return response.data;
  },

  async getActiveTutors() {
    const response = await apiClient.get('/admin/tutors/active');
    return response.data;
  },

  // Student Management
  async getStudents(): Promise<{ students: Student[] }> {
    const response = await apiClient.get('/admin/students');
    return response.data;
  },

  async getStudent(studentId: string): Promise<StudentDetails> {
    const response = await apiClient.get(`/admin/students/${studentId}`);
    return {
      ...response.data.student,
      enrollments: response.data.enrollments || []
    };
  },

  async updateStudent(studentId: string, updates: Partial<StudentDetails>) {
    const response = await apiClient.patch(`/admin/students/${studentId}`, updates);
    return response.data;
  },

  async verifyStudentEmail(studentId: string) {
    const response = await apiClient.post(`/admin/students/${studentId}/verify-email`);
    return response.data;
  },

  async deleteStudent(studentId: string) {
    const response = await apiClient.delete(`/admin/students/${studentId}`);
    return response.data;
  },

  // Course Management
  async createSubject(data: CreateSubjectData) {
    const response = await apiClient.post('/admin/subjects', data);
    return response.data;
  },

  async getAllSubjects() {
    const response = await apiClient.get('/admin/subjects');
    return response.data;
  },

  async getSubject(id: string) {
    const response = await apiClient.get(`/admin/subjects/${id}`);
    return response.data;
  },

  async updateSubject(id: string, data: Partial<CreateSubjectData>) {
    const response = await apiClient.patch(`/admin/subjects/${id}`, data);
    return response.data;
  },

  async deleteSubject(id: string) {
    const response = await apiClient.delete(`/admin/subjects/${id}`);
    return response.data;
  },

  // Term Management
  async createTerm(data: { name: string; startDate: string; endDate: string }) {
    const response = await apiClient.post('/admin/terms', data);
    return response.data;
  },

  async getAllTerms() {
    const response = await apiClient.get('/admin/terms');
    return response.data;
  },

  async getActiveTerm() {
    const response = await apiClient.get('/admin/terms/active');
    return response.data;
  },

  async createClass(data: CreateClassData) {
    const response = await apiClient.post('/admin/classes', data);
    return response.data;
  },

  async getAllClasses() {
    const response = await apiClient.get('/admin/classes');
    return response.data;
  },

  async getClass(id: string) {
    const response = await apiClient.get(`/admin/classes/${id}`);
    return {
      classGroup: response.data.class || response.data, // Handle both possible structures
      sessions: response.data.sessions || [],
      enrollments: response.data.enrollments || [],
      pendingEnrollments: response.data.pendingEnrollments || []
    };
  },

  async updateClass(id: string, data: Partial<CreateClassData>) {
    const response = await apiClient.patch(`/admin/classes/${id}`, data);
    return response.data;
  },

  async deleteClass(id: string) {
    const response = await apiClient.delete(`/admin/classes/${id}`);
    return response.data;
  },

  // Session Management
  async updateSession(id: string, data: Partial<ClassSession>) {
    const response = await apiClient.patch(`/admin/sessions/${id}`, data);
    return response.data;
  },

  // Enrollment Management
async getPendingEnrollments(): Promise<{ pendingEnrollments: PendingEnrollment[] }> {
    const response = await apiClient.get('/admin/pending-enrollments');
    return response.data;
  },

  async enrollStudent(classId: string, studentId: string) {  // ✅ CHANGED param name
    const response = await apiClient.post(`/admin/classes/${classId}/enroll`, { studentId });  // ✅ CHANGED URL
    return response.data;
  },

  async removeStudent(classId: string, enrollmentId: string) {  // ✅ CHANGED param name
    const response = await apiClient.delete(`/admin/classes/${classId}/enrollments/${enrollmentId}`);  // ✅ CHANGED URL
    return response.data;
  },

  async approveEnrollment(classId: string, enrollmentId: string) {  // ✅ CHANGED param name
    const response = await apiClient.post(`/admin/classes/${classId}/enrollments/${enrollmentId}/approve`);  // ✅ CHANGED URL
    return response.data;
  },

  async rejectEnrollment(classId: string, enrollmentId: string) {  // ✅ CHANGED param name
    const response = await apiClient.post(`/admin/classes/${classId}/enrollments/${enrollmentId}/reject`);  // ✅ CHANGED URL
    return response.data;
  },

  async completeEnrollmentTrial(enrollmentId: string) {
    const response = await apiClient.post(`/admin/enrollments/${enrollmentId}/complete-trial`);
    return response.data;
  },

  // Attendance Management
  async getSessionAttendance(sessionId: string): Promise<{ attendance: AttendanceRecord[] }> {
    const response = await apiClient.get(`/sessions/${sessionId}/attendance`);
    return response.data;
  },

  async markAttendance(sessionId: string, attendance: MarkAttendanceData[]): Promise<void> {
    const response = await apiClient.post(`/sessions/${sessionId}/attendance`, { attendance });
    return response.data;
  },

  async updateAttendance(attendanceId: string, data: { attended: boolean; notes?: string }): Promise<void> {
    const response = await apiClient.patch(`/attendance/${attendanceId}`, data);
    return response.data;
  },

  // Invoice Management
  async getAllInvoices(filters?: { status?: string; termId?: string }) {
    const response = await apiClient.get('/admin/invoices', { params: filters });
    return response.data;
  },

  async getInvoice(invoiceId: string) {
    const response = await apiClient.get(`/admin/invoices/${invoiceId}`);
    return response.data;
  },

  async getInvoiceSummary() {
    const response = await apiClient.get('/admin/invoices/summary');
    return response.data;
  },

  async markInvoicePaid(invoiceId: string) {
    const response = await apiClient.patch(`/admin/invoices/${invoiceId}/mark-paid`);
    return response.data;
  },

  async createInvoice(studentId: string, billingCycleId: string) {
    const response = await apiClient.post('/admin/invoices/create', { studentId, billingCycleId });
    return response.data;
  },

  // Billing Cycle Management
  async getBillingCycles(termId: string) {
    const response = await apiClient.get(`/admin/terms/${termId}/billing-cycles`);
    return response.data;
  },

  async getPendingBillingCycles() {
    const response = await apiClient.get('/admin/billing-cycles/pending');
    return response.data;
  },

  async processBillingCycle(cycleId: string) {
    const response = await apiClient.post(`/admin/billing-cycles/${cycleId}/process`);
    return response.data;
  },

  // Trial Status
  async getTrialStatus() {
    const response = await apiClient.get('/admin/enrollments/trial-status');
    return response.data;
  },

  async getCompletedTrials() {
    const response = await apiClient.get('/admin/trials/completed');
    return response.data;
  },

  async getActiveTrials() {
    const response = await apiClient.get('/admin/trials/active');
    return response.data;
  },
};