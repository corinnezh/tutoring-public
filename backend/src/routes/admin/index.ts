// src/routes/admin/index.ts
import { FastifyInstance } from 'fastify';
import { adminTutorRoutes } from './tutors';
import { adminStudentRoutes } from './students';
import { adminClassRoutes } from './classes';
import { adminEnrollmentRoutes } from './enrollments';
import { adminPaymentRoutes } from './payments';
import { adminTermRoutes } from './terms';
import { adminInvoiceRoutes } from './invoice-management';

export async function adminRoutes(fastify: FastifyInstance) {
  // Register all admin route modules
  await fastify.register(adminTutorRoutes);
  await fastify.register(adminStudentRoutes);
  await fastify.register(adminClassRoutes);
  await fastify.register(adminEnrollmentRoutes);
  await fastify.register(adminPaymentRoutes);
  await fastify.register(adminTermRoutes);
  await fastify.register(adminInvoiceRoutes);
}
