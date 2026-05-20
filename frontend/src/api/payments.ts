// src/api/payment.ts
import { apiClient } from './client';

export interface Enrollment {
  id: string;
  classId: string;  // CHANGED from courseOfferingId
  studentId: string;
  enrollmentStatus: 'active' | 'pending' | 'dropped' | 'completed';
  isTrialActive: boolean;
  trialLessonsRemaining: number;
  trialCompletedAt: string | null;
  billingStartDate: string | null;
  enrolledAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  studentId: string;
  termId: string;
  billingCycleId: string | null;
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

export interface InvoiceLineItem {
  id: string;
  invoiceId: string;
  enrollmentId: string | null;
  classId: string | null;  // CHANGED from courseOfferingId
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface EnrollmentStatus {
  enrollment: Enrollment | null;
  invoices: Invoice[];
  isInTrialPeriod: boolean;
  needsPayment: boolean;
}

export interface InvoiceWithDetails {
  invoice: Invoice;
  term: {
    id: string;
    name: string;
  };
  lineItems: Array<{
    lineItem: InvoiceLineItem;
    subject: {  // CHANGED from course
      id: string;
      name: string;
    };
    yearLevel: string;  // NEW
  }>;
}

export interface InvoiceUrls {
  invoice: Invoice;
  invoiceUrl: string | null;
  invoicePdf: string | null;
}

export const paymentApi = {
  /**
   * Get enrollment and payment status for a specific course offering
   */
  async getEnrollmentStatus(classId: string): Promise<EnrollmentStatus> {  // CHANGED param name
    const response = await apiClient.get(`/student/enrollment-status/${classId}`);  // CHANGED URL
    return response.data.status;
  },

  /**
   * Get all invoices for the current student
   */
  async getStudentInvoices(): Promise<InvoiceWithDetails[]> {
    const response = await apiClient.get('/student/invoices');
    return response.data.invoices;
  },

  /**
   * Get invoice details with URLs (Stripe hosted invoice page)
   */
  async getInvoiceDetails(invoiceId: string): Promise<InvoiceUrls> {
    const response = await apiClient.get(`/student/invoices/${invoiceId}`);
    return response.data;
  },

  /**
   * Format currency - amounts are stored in dollars, not cents
   */
  formatCurrency(amount: number): string {
    return `$${amount.toFixed(2)}`;
  },

  /**
   * Get trial progress text
   */
  getTrialProgressText(enrollment: Enrollment | null, trialLessonsAllowed: number = 2): string {
    if (!enrollment) return 'Not enrolled';
    if (!enrollment.isTrialActive) return 'Trial complete';
    const completed = trialLessonsAllowed - enrollment.trialLessonsRemaining;
    return `Trial: ${completed}/${trialLessonsAllowed} lessons`;
  },

  /**
   * Get invoice status badge info
   */
  getInvoiceBadge(status: Invoice['status']): { text: string; class: string } {
    const badges = {
      draft: { text: 'Draft', class: 'badge-draft' },
      sent: { text: 'Sent', class: 'badge-sent' },
      paid: { text: 'Paid', class: 'badge-paid' },
      overdue: { text: 'Overdue', class: 'badge-overdue' },
      cancelled: { text: 'Cancelled', class: 'badge-cancelled' },
    };
    return badges[status];
  },

  /**
   * Check if student is in trial period for any enrollment
   */
  isInTrial(enrollment: Enrollment | null): boolean {
    return enrollment?.isTrialActive ?? false;
  },

  /**
   * Get lessons remaining in trial
   */
  getTrialLessonsRemaining(enrollment: Enrollment | null): number {
    return enrollment?.trialLessonsRemaining ?? 0;
  },

  /**
   * Check if invoice is paid
   */
  isInvoicePaid(invoice: Invoice): boolean {
    return invoice.status === 'paid';
  },

  /**
   * Check if invoice needs payment
   */
  needsPayment(invoice: Invoice): boolean {
    return invoice.status === 'sent' || invoice.status === 'overdue';
  },
};