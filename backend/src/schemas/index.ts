import { z } from 'zod';

// User schemas
export const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(255),
  role: z.enum(['student', 'tutor', 'admin']),
  password: z.string().min(8),
});

export const updateUserSchema = createUserSchema.partial();

// Tutor schemas
export const createTutorSchema = z.object({
  userId: z.string(),
  bio: z.string().optional(),
  subjects: z.array(z.string()).min(1),
  hourlyRate: z.number().positive(),
  availability: z.record(z.array(z.string())).optional(),
});

export const updateTutorSchema = createTutorSchema.partial().omit({ userId: true });

// Class schemas
export const createClassSchema = z.object({
  tutorId: z.string(),
  studentId: z.string(),
  subject: z.string().min(1).max(100),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().positive(),
  meetingLink: z.string().url().optional(),
  notes: z.string().optional(),
});

export const updateClassSchema = z.object({
  status: z.enum(['scheduled', 'completed', 'cancelled']).optional(),
  meetingLink: z.string().url().optional(),
  notes: z.string().optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type CreateTutorInput = z.infer<typeof createTutorSchema>;
export type UpdateTutorInput = z.infer<typeof updateTutorSchema>;
export type CreateClassInput = z.infer<typeof createClassSchema>;
export type UpdateClassInput = z.infer<typeof updateClassSchema>;
