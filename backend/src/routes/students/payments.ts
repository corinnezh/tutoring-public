// src/routes/student/payments.ts
import { FastifyInstance } from 'fastify';
import { db } from '../../db';
import { invoices, invoiceLineItems, classSessions, classes, subjects, terms } from '../../db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { PaymentService } from '../../services/payment.service';
import { StripeService } from '../../services/stripe.service';
import { authenticateUser, requireRole } from '../../middleware/auth';

const paymentService = new PaymentService();
const stripeService = new StripeService();

export async function studentPaymentRoutes(fastify: FastifyInstance) {
  
  // Get invoice URL
  fastify.get(
    '/student/invoices/:invoiceId',
    { preHandler: [authenticateUser, requireRole(['student'])] },
    async (request, reply) => {
      try {
        if (!request.user) {
          return reply.code(401).send({ error: 'Not authenticated' });
        }

        const { invoiceId } = request.params as { invoiceId: string };
        const studentId = request.user.id;

        // Verify this invoice belongs to the student
        const invoice = await db.query.invoices.findFirst({
          where: and(
            eq(invoices.id, invoiceId),
            eq(invoices.studentId, studentId)
          ),
          with: {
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
          return reply.code(404).send({ error: 'Invoice not found' });
        }

        // Get Stripe invoice URL if it exists
        let stripeInvoiceUrl = null;
        let stripeInvoicePdf = null;

        if (invoice.stripeInvoiceId) {
          try {
            const stripeInvoice = await stripeService.getInvoice(invoice.stripeInvoiceId);
            stripeInvoiceUrl = stripeInvoice.hosted_invoice_url;
            stripeInvoicePdf = stripeInvoice.invoice_pdf;
          } catch (error) {
            fastify.log.error(error, 'Failed to fetch Stripe invoice:');
          }
        }

        return reply.send({ 
          invoice,
          invoiceUrl: stripeInvoiceUrl,
          invoicePdf: stripeInvoicePdf,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch invoice' });
      }
    }
  );

  // Get all student's invoices
  fastify.get(
    '/student/invoices',
    { preHandler: [authenticateUser, requireRole(['student'])] },
    async (request, reply) => {
      try {
        if (!request.user) {
          return reply.code(401).send({ error: 'Not authenticated' });
        }

        const studentId = request.user.id;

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

        // Get line items for each invoice
        const invoicesWithDetails = await Promise.all(
          studentInvoices.map(async ({ invoice, term }) => {
            const lineItems = await db
              .select({
                lineItem: invoiceLineItems,
                subject: {
                  id: subjects.id,
                  name: subjects.name,
                },
                yearLevel: classes.yearLevel,
              })
              .from(invoiceLineItems)
              .leftJoin(classes, eq(invoiceLineItems.classId, classes.id))
              .leftJoin(subjects, eq(classes.subjectId, subjects.id))
              .where(eq(invoiceLineItems.invoiceId, invoice.id));

            return {
              invoice,
              term,
              lineItems,
            };
          })
        );

        return reply.send({ invoices: invoicesWithDetails });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch invoices' });
      }
    }
  );
}