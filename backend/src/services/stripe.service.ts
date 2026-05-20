// src/services/stripe.service.ts
import Stripe from 'stripe';

// Initialize Stripe client lazily to avoid errors on module load
let stripe: Stripe | null = null;

function getStripeClient(): Stripe {
  if (!stripe) {
    const apiKey = process.env.STRIPE_SECRET_KEY;
    if (!apiKey) {
      throw new Error(
        'STRIPE_SECRET_KEY environment variable is required. Please add it to your .env file.'
      );
    }
    stripe = new Stripe(apiKey, {
      apiVersion: '2025-12-15.clover',
    });
  }
  return stripe;
}

export class StripeService {
  /**
   * Create a new Stripe customer
   */
  async createCustomer(email: string, name: string, studentId: string) {
    const client = getStripeClient();
    
    return await client.customers.create({
      email,
      name,
      metadata: { 
        studentId,
        source: 'ryse_academy'
      },
    });
  }
/**
 * Create an invoice with multiple line items
 */
/**
 * Create an invoice with multiple line items
 */
async createInvoiceWithLineItems(
  customerId: string,
  lineItems: Array<{
    description: string;
    amount: number;
    quantity?: number;
    metadata?: Record<string, string>;
  }>,
  metadata: Record<string, string>,
  dueDate?: Date
) {
  const client = getStripeClient();

  // Step 1: Create invoice FIRST in draft
  const invoice = await client.invoices.create({
    customer: customerId,
    collection_method: 'send_invoice',
    days_until_due: 7,
    auto_advance: false, // Keep in draft
  });

  // Step 2: Create invoice items attached to THIS invoice
  for (const item of lineItems) {
    const invoiceItem = await client.invoiceItems.create({
      customer: customerId,
      invoice: invoice.id, // ← Attach directly to this invoice
      amount: item.amount,
      currency: 'aud',
      description: item.description,
    });
  }

  // Step 3: Retrieve to verify items attached
  const updatedInvoice = await client.invoices.retrieve(invoice.id);
  if (updatedInvoice.total === 0) {
    throw new Error(`Invoice ${invoice.id} has $0 total - items did not attach!`);
  }

  // Step 4: Finalize and send
  await client.invoices.finalizeInvoice(invoice.id);
  await client.invoices.sendInvoice(invoice.id);

  return updatedInvoice;
}

  /**
   * Get invoice details
   */
  async getInvoice(invoiceId: string) {
    return await getStripeClient().invoices.retrieve(invoiceId);
  }

  /**
   * Get customer's invoices
   */
  async getCustomerInvoices(customerId: string) {
    return await getStripeClient().invoices.list({
      customer: customerId,
      limit: 100,
    });
  }

  /**
   * Check if an invoice is paid
   */
  async isInvoicePaid(invoiceId: string): Promise<boolean> {
    const invoice = await this.getInvoice(invoiceId);
    return invoice.status === 'paid';
  }

  /**
   * Get customer by ID
   */
  async getCustomer(customerId: string) {
    return await getStripeClient().customers.retrieve(customerId);
  }

  /**
   * Update customer
   */
  async updateCustomer(customerId: string, data: Stripe.CustomerUpdateParams) {
    return await getStripeClient().customers.update(customerId, data);
  }

  /**
   * Create customer portal session (for students to manage payment methods)
   */
  async createCustomerPortalSession(customerId: string, returnUrl: string) {
    const client = getStripeClient();
    
    return await client.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
  }

  /**
   * Void/cancel an invoice
   */
  async voidInvoice(invoiceId: string) {
    const client = getStripeClient();
    return await client.invoices.voidInvoice(invoiceId);
  }

  /**
   * Mark invoice as uncollectible
   */
  async markInvoiceUncollectible(invoiceId: string) {
    const client = getStripeClient();
    return await client.invoices.markUncollectible(invoiceId);
  }
}