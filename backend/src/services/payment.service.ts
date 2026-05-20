// src/services/payment.service.ts
import { db } from '../db';
import { 
  invoices,
  invoiceLineItems,
  classEnrollments,
  users, 
  classes,
  subjects,
  terms,
  billingCycles,
  classSessions
} from '../db/schema';
import { eq, and, desc, sql } from 'drizzle-orm';
import { StripeService } from './stripe.service';
import { NotificationService } from './notification.service';

const stripeService = new StripeService();

export class PaymentService {
  /**
   * Get student's enrollment and payment status for a specific class
   */
  async getStudentEnrollmentStatus(studentId: string, classId: string) {
    const enrollment = await db.query.classEnrollments.findFirst({
      where: and(
        eq(classEnrollments.studentId, studentId),
        eq(classEnrollments.classId, classId)
      ),
      with: {
        class: {
          with: {
            subject: true,
            term: true
          }
        }
      }
    });

    if (!enrollment) {
      return {
        enrollment: null,
        invoices: [],
        isInTrialPeriod: false,
        needsPayment: false,
      };
    }

    const studentInvoices = await db.query.invoices.findMany({
      where: and(
        eq(invoices.studentId, studentId),
        eq(invoices.termId, enrollment.class.termId)
      ),
      with: {
        lineItems: true
      }
    });

    return {
      enrollment,
      invoices: studentInvoices,
      isInTrialPeriod: enrollment.isTrialActive,
      needsPayment: !enrollment.isTrialActive && studentInvoices.some(inv => inv.status !== 'paid'),
    };
  }

  /**
   * Update trial progress after attendance is marked
   */
  async updateTrialProgress(studentId: string, sessionId: string, attended: boolean) {
    const session = await db.query.classSessions.findFirst({
      where: eq(classSessions.id, sessionId),
      with: {
        class: {
          with: { subject: true }
        }
      },
    });

    if (!session) {
      throw new Error('Session not found');
    }

    const enrollment = await db.query.classEnrollments.findFirst({
      where: and(
        eq(classEnrollments.studentId, studentId),
        eq(classEnrollments.classId, session.classId)
      ),
    });

    if (!enrollment) {
      throw new Error('Student not enrolled in this class');
    }

    if (attended && enrollment.isTrialActive && enrollment.trialLessonsRemaining > 0) {
      const newRemaining = enrollment.trialLessonsRemaining - 1;
      const trialCompleted = newRemaining === 0;

      const [updatedEnrollment] = await db
        .update(classEnrollments)
        .set({
          trialLessonsRemaining: newRemaining,
          isTrialActive: !trialCompleted,
          trialCompletedAt: trialCompleted ? new Date() : null,
          billingStartDate: trialCompleted ? new Date() : null,
          enrollmentStatus: trialCompleted ? 'active' : enrollment.enrollmentStatus,
          updatedAt: new Date(),
        })
        .where(eq(classEnrollments.id, enrollment.id))
        .returning();

      return updatedEnrollment;
    }

    return enrollment;
  }

  /**
   * Generate invoice for a student for a billing cycle (TERM-BASED)
   */
  async generateInvoiceForStudent(studentId: string, billingCycleId: string) {
    const cycle = await db.query.billingCycles.findFirst({
      where: eq(billingCycles.id, billingCycleId),
      with: { term: true }
    });

    if (!cycle) {
      throw new Error('Billing cycle not found');
    }

    const student = await db.query.users.findFirst({
      where: eq(users.id, studentId),
    });

    if (!student) {
      throw new Error('Student not found');
    }

    // Get all active enrollments for this student in this term (with completed trials)
    const enrollments = await db.query.classEnrollments.findMany({
      where: and(
        eq(classEnrollments.studentId, studentId),
        eq(classEnrollments.enrollmentStatus, 'active'),
        eq(classEnrollments.isTrialActive, false) // Only bill after trial
      ),
      with: {
        class: {
          with: { subject: true }
        }
      }
    });

    // Filter enrollments for this term only
    const termEnrollments = enrollments.filter(e => 
      e.class && e.class.termId === cycle.termId
    );

    if (termEnrollments.length === 0) {
      return null; // No active enrollments to bill
    }

    // Check if invoice already exists for this cycle
    const existingInvoice = await db.query.invoices.findFirst({
      where: and(
        eq(invoices.studentId, studentId),
        eq(invoices.billingCycleId, billingCycleId)
      ),
    });

    if (existingInvoice) {
      return existingInvoice;
    }

    // Generate invoice number
    const invoiceNumber = await this.generateInvoiceNumber(cycle.termId);

    // Create invoice
    const [invoice] = await db.insert(invoices).values({
      invoiceNumber,
      studentId,
      termId: cycle.termId,
      billingCycleId,
      subtotal: 0,
      tax: 0,
      total: 0,
      status: 'draft',
      dueDate: cycle.paymentDueDate,
    }).returning();

    let totalAmount = 0;

    // Create line items for each enrollment - ONE LINE PER CLASS
    for (const enrollment of termEnrollments) {
      if (!enrollment.class) continue;

      const yearLevel = enrollment.class.yearLevel;
      const subject = enrollment.class.subject;
      
      // Get price based on year level
      const termPrice = yearLevel === 'Year 11' 
        ? subject.year11TermPrice 
        : subject.year12TermPrice;

      totalAmount += termPrice;

      // Create class name: "Year 12 Chemistry"
      const className = `${yearLevel} ${subject.name}`;

      await db.insert(invoiceLineItems).values({
        invoiceId: invoice.id,
        enrollmentId: enrollment.id,
        classId: enrollment.classId,
        description: `${className} - ${cycle.term.name}`,
        quantity: 1, // One term
        unitPrice: termPrice,
        amount: termPrice,
      });
    }

    if (totalAmount === 0) {
      // No billable items, delete draft invoice
      await db.delete(invoices).where(eq(invoices.id, invoice.id));
      return null;
    }

    // Update invoice totals
    const [updatedInvoice] = await db
      .update(invoices)
      .set({
        subtotal: totalAmount,
        total: totalAmount,
        status: 'sent',
        issuedAt: new Date(),
      })
      .where(eq(invoices.id, invoice.id))
      .returning();

    // Create Stripe invoice
    try {
      await this.createStripeInvoice(updatedInvoice.id);
    } catch (error) {
      console.error('Failed to create Stripe invoice:', error);
      // Don't fail the whole operation if Stripe fails
    }

    // Send notification
    await NotificationService.notifyInvoiceGenerated(
      studentId,
      updatedInvoice.id,
      invoiceNumber,
      totalAmount
    );

    return updatedInvoice;
  }

  /**
   * Create Stripe invoice for an existing invoice record
   */
  /**
 * Create Stripe invoice for an existing invoice record
 */
async createStripeInvoice(invoiceId: string) {
  const invoice = await db.query.invoices.findFirst({
    where: eq(invoices.id, invoiceId),
    with: {
      student: true,
      term: true,
      lineItems: {
        with: {
          class: {
            with: { subject: true }
          }
        }
      }
    }
  });

  if (!invoice) {
    throw new Error('Invoice not found');
  }

  if (!invoice.lineItems || invoice.lineItems.length === 0) {
    throw new Error('Invoice has no line items');
  }

  // Create or get Stripe customer
  let stripeCustomerId = invoice.student.stripeCustomerId;
  
  if (!stripeCustomerId) {
    const customer = await stripeService.createCustomer(
      invoice.student.email,
      invoice.student.name,
      invoice.studentId
    );
    stripeCustomerId = customer.id;

    await db
      .update(users)
      .set({ stripeCustomerId: customer.id })
      .where(eq(users.id, invoice.studentId));
  }

  // Prepare line items for Stripe
  // Prepare line items for Stripe
  const stripeLineItems = invoice.lineItems.map(item => ({
    description: item.description,
    amount: item.amount,
    // REMOVE quantity and metadata - bare minimum only
  }));

  // Create invoice in Stripe
  const stripeInvoice = await stripeService.createInvoiceWithLineItems(
    stripeCustomerId,
    stripeLineItems,
    {
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      studentId: invoice.studentId,
      termId: invoice.termId,
      termName: invoice.term.name,
    },
    invoice.dueDate || undefined
  );

  // Update invoice with Stripe ID
  await db
    .update(invoices)
    .set({
      stripeInvoiceId: stripeInvoice.id, // Use stripeInvoice instead
      stripePaymentIntentId: null, // Will be populated when payment is made
    })
    .where(eq(invoices.id, invoice.id));

  return stripeInvoice;
}

  /**
   * Process all invoices for a billing cycle
   */
  async processInvoicesForCycle(billingCycleId: string) {
    const cycle = await db.query.billingCycles.findFirst({
      where: eq(billingCycles.id, billingCycleId)
    });

    if (!cycle || cycle.isProcessed) {
      throw new Error('Billing cycle not found or already processed');
    }

    // Get all students with active enrollments in this term (with completed trials)
    const enrollments = await db.query.classEnrollments.findMany({
      where: and(
        eq(classEnrollments.enrollmentStatus, 'active'),
        eq(classEnrollments.isTrialActive, false)
      ),
      with: {
        class: true
      }
    });

    // Filter for this term
    const termEnrollments = enrollments.filter(e => 
      e.class && e.class.termId === cycle.termId
    );

    const uniqueStudents = [...new Set(termEnrollments.map(e => e.studentId))];
    const generatedInvoices = [];

    for (const studentId of uniqueStudents) {
      try {
        const invoice = await this.generateInvoiceForStudent(studentId, billingCycleId);
        if (invoice) {
          generatedInvoices.push(invoice);
        }
      } catch (error) {
        console.error(`Failed to generate invoice for student ${studentId}:`, error);
      }
    }

    // Mark cycle as processed
    await db.update(billingCycles)
      .set({
        isProcessed: true,
        processedAt: new Date()
      })
      .where(eq(billingCycles.id, billingCycleId));

    return generatedInvoices;
  }

  /**
   * Generate invoice number
   */
  async generateInvoiceNumber(termId: string): Promise<string> {
    const term = await db.query.terms.findFirst({
      where: eq(terms.id, termId)
    });

    if (!term) {
      throw new Error('Term not found');
    }

    const result = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(invoices)
      .where(eq(invoices.termId, termId));

    const termCode = term.name.replace(/\s+/g, '').toUpperCase().slice(0, 6);
    const sequence = String(Number(result[0]?.count || 0) + 1).padStart(4, '0');

    return `INV-${termCode}-${sequence}`;
  }

  /**
   * Handle Stripe webhook for invoice payment
   */
  async handleInvoicePaid(stripeInvoiceId: string) {
    const invoice = await db.query.invoices.findFirst({
      where: eq(invoices.stripeInvoiceId, stripeInvoiceId),
    });

    if (!invoice) {
      console.error('Invoice record not found for Stripe invoice:', stripeInvoiceId);
      return;
    }

    await db
      .update(invoices)
      .set({
        status: 'paid',
        paidAt: new Date(),
      })
      .where(eq(invoices.id, invoice.id));

    await NotificationService.notifyPaymentReceived(
      invoice.studentId,
      invoice.id,
      invoice.invoiceNumber,
      invoice.total
    );

  }

  /**
   * Get all invoices for a student
   */
  async getStudentInvoices(studentId: string) {
    const studentInvoices = await db
      .select({
        invoice: invoices,
        term: {
          id: terms.id,
          name: terms.name,
        },
      })
      .from(invoices)
      .leftJoin(terms, eq(invoices.termId, terms.id))
      .where(eq(invoices.studentId, studentId))
      .orderBy(desc(invoices.createdAt));

    return studentInvoices;
  }

/**
 * Handle failed invoice payment
 */
async handleInvoicePaymentFailed(stripeInvoiceId: string) {
  const invoice = await db.query.invoices.findFirst({
    where: eq(invoices.stripeInvoiceId, stripeInvoiceId),
  });

  if (!invoice) {
    console.error('Invoice record not found for Stripe invoice:', stripeInvoiceId);
    return;
  }

  // Update invoice status to overdue
  await db
    .update(invoices)
    .set({
      status: 'overdue',
    })
    .where(eq(invoices.id, invoice.id));

}
}