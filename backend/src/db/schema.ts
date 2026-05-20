import { relations } from 'drizzle-orm';
import { pgTable, varchar, text, integer, timestamp, decimal, boolean, pgEnum, uuid, unique } from 'drizzle-orm/pg-core';

// Enums
export const userRoleEnum = pgEnum('user_role', ['student', 'tutor', 'admin']);
export const tutorStatusEnum = pgEnum('tutor_status', ['pending', 'active', 'rejected', 'suspended']);
export const sessionStatusEnum = pgEnum('session_status', ['scheduled', 'completed', 'cancelled']);
export const bookingTypeEnum = pgEnum('booking_type', ['open', 'private', 'admin_only']);
export const enrollmentStatusEnum = pgEnum('enrollment_status', ['active', 'dropped', 'completed', 'pending']);
export const dayOfWeekEnum = pgEnum('day_of_week', ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']);
export const attendanceStatusEnum = pgEnum('attendance_status', ['present', 'absent', 'late']);
export const notificationTypeEnum = pgEnum('notification_type', [
  'enrollment_approved',
  'enrollment_rejected',
  'class_cancelled',
  'class_rescheduled',
  'new_resource',
  'new_task',
  'task_due_soon',
  'admin_broadcast',
  'session_reminder',
  'invoice_generated',
  'payment_received',
  'payment_overdue',
]);
export const invoiceStatusEnum = pgEnum('invoice_status', ['draft', 'sent', 'paid', 'overdue', 'cancelled']);
export const subjectNameEnum = pgEnum('subject_name', ['Physics', 'Chemistry']);

// Users table (unchanged)
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  role: userRoleEnum('role').notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  isEmailVerified: boolean('is_email_verified').notNull().default(false),
  profileComplete: boolean('profile_complete').notNull().default(false),
  tutorStatus: tutorStatusEnum('tutor_status'),
  stripeCustomerId: varchar('stripe_customer_id', { length: 255 }),
  reviewedBy: uuid('reviewed_by').references((): any => users.id),
  reviewedAt: timestamp('reviewed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const emailVerificationTokens = pgTable('email_verification_tokens', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow()
});

// Tutors (unchanged)
export const tutors = pgTable('tutors', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id).notNull().unique(),
  bio: text('bio'),
  subjects: text('subjects').notNull(),
  hourlyRate: decimal('hourly_rate', { precision: 10, scale: 2 }).notNull(),
  availability: text('availability'),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Terms table (unchanged)
export const terms = pgTable('terms', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull(),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// NEW: Subjects table for pricing and configuration
// In schema.ts, modify the subjects table:
export const subjects = pgTable('subjects', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: subjectNameEnum('name').notNull().unique(),
  year11TermPrice: integer('year11_term_price').notNull(), // cents: 74000 for $740
  year12TermPrice: integer('year12_term_price').notNull(), // cents: 89000 for $890
  trialLessonsAllowed: integer('trial_lessons_allowed').notNull().default(2),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Simplified: Classes (formerly courseOfferings)
export const classes = pgTable('classes', {
  id: uuid('id').primaryKey().defaultRandom(),
  
  // Subject and level
  subjectId: uuid('subject_id').references(() => subjects.id, { onDelete: 'restrict' }).notNull(),
  yearLevel: varchar('year_level', { length: 50 }).notNull(), // "Year 11", "Year 12"
  
  // Term and tutor
  termId: uuid('term_id').references(() => terms.id, { onDelete: 'cascade' }).notNull(),
  tutorId: uuid('tutor_id').references(() => tutors.id, { onDelete: 'restrict' }).notNull(),
  
  // Scheduling
  dayOfWeek: dayOfWeekEnum('day_of_week').notNull(),
  startTime: varchar('start_time', { length: 5 }).notNull(), // "15:00"
  durationMinutes: integer('duration_minutes').notNull(),
  
  // Capacity and access
  maxCapacity: integer('max_capacity').notNull(),
  bookingType: bookingTypeEnum('booking_type').default('open').notNull(),
  
  // Optional details
  meetingLink: varchar('meeting_link', { length: 500 }),
  description: text('description'),
  notes: text('notes'),
  
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  // Prevent duplicate classes
  uniqueClass: unique().on(table.subjectId, table.yearLevel, table.termId, table.dayOfWeek, table.startTime, table.tutorId)
}));

// UPDATED: Class Sessions - now references course offerings
// In schema.ts, modify classSessions table:
export const classSessions = pgTable('class_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  classId: uuid('class_id').references(() => classes.id, { onDelete: 'cascade' }).notNull(),
  scheduledAt: timestamp('scheduled_at').notNull(),
  durationMinutes: integer('duration_minutes').notNull(),
  status: sessionStatusEnum('status').default('scheduled').notNull(),
  meetingLink: varchar('meeting_link', { length: 500 }),
  notes: text('notes'),
  // REMOVED: isBillable, billingCycleId, invoiceLineItemId
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// UPDATED: Class Enrollments - with trial tracking built in
export const classEnrollments = pgTable('class_enrollments', {
  id: uuid('id').primaryKey().defaultRandom(),
  classId: uuid('class_id').references(() => classes.id, { onDelete: 'cascade' }).notNull(), // CHANGED
  studentId: uuid('student_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  enrollmentStatus: enrollmentStatusEnum('enrollment_status').default('pending').notNull(),
  
  // Trial tracking
  isTrialActive: boolean('is_trial_active').notNull().default(true),
  trialLessonsRemaining: integer('trial_lessons_remaining').notNull(),
  trialCompletedAt: timestamp('trial_completed_at'),
  
  // Billing
  billingStartDate: timestamp('billing_start_date'),
  
  enrolledAt: timestamp('enrolled_at').defaultNow().notNull(),
  droppedAt: timestamp('dropped_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Session Attendance (updated to reference enrollments)
export const sessionAttendance = pgTable('session_attendance', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('session_id').references(() => classSessions.id, { onDelete: 'cascade' }).notNull(),
  enrollmentId: uuid('enrollment_id').references(() => classEnrollments.id, { onDelete: 'cascade' }).notNull(),
  studentId: uuid('student_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  attended: boolean('attended').default(false).notNull(),
  isMakeup: boolean('is_makeup').default(false).notNull(),
  isTrialLesson: boolean('is_trial_lesson').default(false).notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// NEW: Billing Cycles - define when invoices are generated
export const billingCycles = pgTable('billing_cycles', {
  id: uuid('id').primaryKey().defaultRandom(),
  termId: uuid('term_id').references(() => terms.id, { onDelete: 'cascade' }).notNull().unique(), // One cycle per term
  
  invoiceGenerationDate: timestamp('invoice_generation_date').notNull(),
  paymentDueDate: timestamp('payment_due_date').notNull(),
  
  isProcessed: boolean('is_processed').notNull().default(false),
  processedAt: timestamp('processed_at'),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// NEW: Invoices - replacing studentPayments
export const invoices = pgTable('invoices', {
  id: uuid('id').primaryKey().defaultRandom(),
  invoiceNumber: varchar('invoice_number', { length: 50 }).notNull().unique(),
  studentId: uuid('student_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  termId: uuid('term_id').references(() => terms.id, { onDelete: 'cascade' }).notNull(),
  billingCycleId: uuid('billing_cycle_id').references(() => billingCycles.id),
  
  subtotal: integer('subtotal').notNull(), // cents
  tax: integer('tax').notNull().default(0),
  total: integer('total').notNull(),
  
  status: invoiceStatusEnum('status').notNull().default('draft'),
  
  stripeInvoiceId: varchar('stripe_invoice_id', { length: 255 }).unique(),
  stripePaymentIntentId: varchar('stripe_payment_intent_id', { length: 255 }),
  
  issuedAt: timestamp('issued_at'),
  dueDate: timestamp('due_date'),
  paidAt: timestamp('paid_at'),
  
  notes: text('notes'),
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// NEW: Invoice Line Items - detailed breakdown
// In schema.ts:
export const invoiceLineItems = pgTable('invoice_line_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  invoiceId: uuid('invoice_id').references(() => invoices.id, { onDelete: 'cascade' }).notNull(),
  enrollmentId: uuid('enrollment_id').references(() => classEnrollments.id),
  classId: uuid('class_id').references(() => classes.id),
  
  description: varchar('description', { length: 500 }).notNull(),
  quantity: integer('quantity').notNull().default(1), // Always 1 for term-based
  unitPrice: integer('unit_price').notNull(), // Term price
  amount: integer('amount').notNull(), // Same as unitPrice
  
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Notifications (updated with new types)
export const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  recipientId: uuid('recipient_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  senderId: uuid('sender_id').references(() => users.id),
  type: notificationTypeEnum('type').notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  relatedClassId: uuid('related_class_id').references(() => classes.id, { onDelete: 'cascade' }), // CHANGED
  relatedSessionId: uuid('related_session_id').references(() => classSessions.id, { onDelete: 'cascade' }),
  relatedInvoiceId: uuid('related_invoice_id').references(() => invoices.id, { onDelete: 'cascade' }),
  isRead: boolean('is_read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// NEW: Subjects relations
export const subjectsRelations = relations(subjects, ({ many }) => ({
  classes: many(classes)
}));

// Updated: Users relations (unchanged)
export const usersRelations = relations(users, ({ many, one }) => ({
  emailVerificationTokens: many(emailVerificationTokens),
  enrollments: many(classEnrollments),
  notifications: many(notifications),
  invoices: many(invoices),
  reviewedByAdmin: one(users, {
    fields: [users.reviewedBy],
    references: [users.id]
  })
}));

export const emailVerificationTokensRelations = relations(emailVerificationTokens, ({ one }) => ({
  user: one(users, {
    fields: [emailVerificationTokens.userId],
    references: [users.id]
  })
}));

export const tutorsRelations = relations(tutors, ({ one, many }) => ({
  user: one(users, {
    fields: [tutors.userId],
    references: [users.id]
  }),
  classes: many(classes) // CHANGED from courseOfferings
}));

export const termsRelations = relations(terms, ({ many, one }) => ({ // CHANGED: one-to-one with billingCycle
  classes: many(classes), // CHANGED from courseOfferings
  billingCycle: one(billingCycles, { // CHANGED: singular, one-to-one
    fields: [terms.id],
    references: [billingCycles.termId]
  }),
  invoices: many(invoices)
}));

// REMOVED: coursesRelations

// NEW: Classes relations (replaces courseOfferingsRelations)
export const classesRelations = relations(classes, ({ one, many }) => ({
  subject: one(subjects, {
    fields: [classes.subjectId],
    references: [subjects.id]
  }),
  term: one(terms, {
    fields: [classes.termId],
    references: [terms.id]
  }),
  tutor: one(tutors, {
    fields: [classes.tutorId],
    references: [tutors.id]
  }),
  sessions: many(classSessions),
  enrollments: many(classEnrollments)
}));

export const classSessionsRelations = relations(classSessions, ({ one, many }) => ({
  class: one(classes, {
    fields: [classSessions.classId],
    references: [classes.id]
  }),
  // REMOVED: billingCycle, invoiceLineItem relations
  attendance: many(sessionAttendance)
}));

export const classEnrollmentsRelations = relations(classEnrollments, ({ one, many }) => ({
  class: one(classes, { // CHANGED from courseOffering
    fields: [classEnrollments.classId],
    references: [classes.id]
  }),
  student: one(users, {
    fields: [classEnrollments.studentId],
    references: [users.id]
  }),
  attendance: many(sessionAttendance),
  invoiceLineItems: many(invoiceLineItems)
}));

export const sessionAttendanceRelations = relations(sessionAttendance, ({ one }) => ({
  session: one(classSessions, {
    fields: [sessionAttendance.sessionId],
    references: [classSessions.id]
  }),
  student: one(users, {
    fields: [sessionAttendance.studentId],
    references: [users.id]
  }),
  enrollment: one(classEnrollments, {
    fields: [sessionAttendance.enrollmentId],
    references: [classEnrollments.id]
  })
}));

export const billingCyclesRelations = relations(billingCycles, ({ one, many }) => ({
  term: one(terms, {
    fields: [billingCycles.termId],
    references: [terms.id]
  }),
  invoices: many(invoices),
  sessions: many(classSessions)
}));

export const invoicesRelations = relations(invoices, ({ one, many }) => ({
  student: one(users, {
    fields: [invoices.studentId],
    references: [users.id]
  }),
  term: one(terms, {
    fields: [invoices.termId],
    references: [terms.id]
  }),
  billingCycle: one(billingCycles, {
    fields: [invoices.billingCycleId],
    references: [billingCycles.id]
  }),
  lineItems: many(invoiceLineItems),
  notifications: many(notifications)
}));

export const invoiceLineItemsRelations = relations(invoiceLineItems, ({ one }) => ({ // REMOVED: many
  invoice: one(invoices, {
    fields: [invoiceLineItems.invoiceId],
    references: [invoices.id]
  }),
  enrollment: one(classEnrollments, {
    fields: [invoiceLineItems.enrollmentId],
    references: [classEnrollments.id]
  }),
  class: one(classes, {
    fields: [invoiceLineItems.classId],
    references: [classes.id]
  }),
  // REMOVED: sessions: many(classSessions)
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  recipient: one(users, {
    fields: [notifications.recipientId],
    references: [users.id]
  }),
  sender: one(users, {
    fields: [notifications.senderId],
    references: [users.id]
  }),
  class: one(classes, { // CHANGED from courseOffering
    fields: [notifications.relatedClassId],
    references: [classes.id]
  }),
  session: one(classSessions, {
    fields: [notifications.relatedSessionId],
    references: [classSessions.id]
  }),
  invoice: one(invoices, {
    fields: [notifications.relatedInvoiceId],
    references: [invoices.id]
  })
}));

// Export types
export type Subject = typeof subjects.$inferSelect;
export type NewSubject = typeof subjects.$inferInsert;

export type Class = typeof classes.$inferSelect;
export type NewClass = typeof classes.$inferInsert;

// Keep all other type exports the same
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Tutor = typeof tutors.$inferSelect;
export type NewTutor = typeof tutors.$inferInsert;

export type Term = typeof terms.$inferSelect;
export type NewTerm = typeof terms.$inferInsert;

export type ClassSession = typeof classSessions.$inferSelect;
export type NewClassSession = typeof classSessions.$inferInsert;

export type ClassEnrollment = typeof classEnrollments.$inferSelect;
export type NewClassEnrollment = typeof classEnrollments.$inferInsert;

export type SessionAttendance = typeof sessionAttendance.$inferSelect;
export type NewSessionAttendance = typeof sessionAttendance.$inferInsert;

export type BillingCycle = typeof billingCycles.$inferSelect;
export type NewBillingCycle = typeof billingCycles.$inferInsert;

export type Invoice = typeof invoices.$inferSelect;
export type NewInvoice = typeof invoices.$inferInsert;

export type InvoiceLineItem = typeof invoiceLineItems.$inferSelect;
export type NewInvoiceLineItem = typeof invoiceLineItems.$inferInsert;

export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;