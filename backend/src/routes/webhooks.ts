// src/routes/webhooks/stripe.ts
import { FastifyInstance } from 'fastify';
import Stripe from 'stripe';
import { PaymentService } from '../services/payment.service';

function getStripeClient(): Stripe {
  const apiKey = process.env.STRIPE_SECRET_KEY;
  if (!apiKey) {
    throw new Error('STRIPE_SECRET_KEY environment variable is required');
  }
  return new Stripe(apiKey, {
    apiVersion: '2025-12-15.clover',
  });
}

const paymentService = new PaymentService();

export async function stripeWebhookRoutes(fastify: FastifyInstance) {
  
  // Add content type parser for raw body (needed for webhook signature verification)
  fastify.addContentTypeParser(
    'application/json',
    { parseAs: 'buffer' },
    (req, body, done) => {
      done(null, body);
    }
  );

  fastify.post('/webhooks/stripe', async (request, reply) => {
    try {
      const sig = request.headers['stripe-signature'];

      if (!sig) {
        fastify.log.error('Missing stripe-signature header');
        return reply.code(400).send({ error: 'Missing stripe-signature header' });
      }

      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
      
      if (!webhookSecret) {
        fastify.log.error('STRIPE_WEBHOOK_SECRET not configured');
        return reply.code(500).send({ error: 'Webhook not configured' });
      }

      let event: Stripe.Event;

      try {
        const stripe = getStripeClient();
        // request.body is now a Buffer thanks to our content type parser
        event = stripe.webhooks.constructEvent(
          request.body as Buffer,
          sig,
          webhookSecret
        );
      } catch (err: any) {
        fastify.log.error(err, 'Webhook signature verification failed');
        return reply.code(400).send({ error: `Webhook Error: ${err.message}` });
      }

      fastify.log.info(`✅ Webhook verified: ${event.type}`);

      // Handle the event
      switch (event.type) {
        case 'invoice.paid':
          const paidInvoice = event.data.object as Stripe.Invoice;
          await paymentService.handleInvoicePaid(paidInvoice.id);
          fastify.log.info(`💰 Invoice paid: ${paidInvoice.id}`);
          break;

        case 'invoice.payment_failed':
          const failedInvoice = event.data.object as Stripe.Invoice;
          fastify.log.warn(`❌ Invoice payment failed: ${failedInvoice.id}`);
          await paymentService.handleInvoicePaymentFailed(failedInvoice.id);
          break;

        case 'invoice.finalized':
          const finalizedInvoice = event.data.object as Stripe.Invoice;
          fastify.log.info(`📄 Invoice finalized: ${finalizedInvoice.id}`);
          break;

        case 'invoice.payment_action_required':
          const actionRequiredInvoice = event.data.object as Stripe.Invoice;
          fastify.log.warn(`⚠️ Invoice requires action: ${actionRequiredInvoice.id}`);
          break;

        case 'customer.created':
          const customer = event.data.object as Stripe.Customer;
          fastify.log.info(`👤 Customer created: ${customer.id}`);
          break;

        default:
          fastify.log.info(`ℹ️ Unhandled event type: ${event.type}`);
      }

      return reply.send({ received: true, event: event.type });
    } catch (error) {
      fastify.log.error(error, 'Webhook handler error:');
      return reply.code(500).send({ error: 'Webhook handler failed' });
    }
  });
}