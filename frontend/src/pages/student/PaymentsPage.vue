<template>
  <div class="payments-page">
    <div class="page-header">
      <div class="header-content">
        <button @click="goBack" class="btn-back">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          Back
        </button>
        <h1 class="page-title">Payments & Invoices</h1>
      </div>
    </div>

    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading invoices...</p>
    </div>

    <div v-else class="payments-content">
      <!-- Summary Cards -->
      <div class="summary-cards">
        <div class="summary-card">
          <div class="summary-icon total">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M2 8.5H22" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M6 16.5H8" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M10.5 16.5H14.5" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M6.44 3.5H17.55C21.11 3.5 22 4.39 22 7.92V16.08C22 19.61 21.11 20.5 17.56 20.5H6.44C2.89 20.5 2 19.61 2 16.08V7.92C2 4.39 2.89 3.5 6.44 3.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="summary-details">
            <span class="summary-label">Total Invoices</span>
            <span class="summary-value">{{ invoices.length }}</span>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon paid">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M7.75 12L10.58 14.83L16.25 9.17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="summary-details">
            <span class="summary-label">Paid</span>
            <span class="summary-value">{{ paidCount }}</span>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon unpaid">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12 8V13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M11.9946 16H12.0036" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="summary-details">
            <span class="summary-label">Unpaid</span>
            <span class="summary-value">{{ unpaidCount }}</span>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon amount">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M8.67 14H4C2.9 14 2 14.9 2 16V22H8.67V14Z" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M13.33 10H10.66C9.56003 10 8.66003 10.9 8.66003 12V22H15.33V12C15.33 10.9 14.44 10 13.33 10Z" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M20 17H15.33V22H22V19C22 17.9 21.1 17 20 17Z" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12.52 2.07L13.05 3.13C13.12 3.28 13.31 3.42 13.47 3.44L14.43 3.60999C15.04 3.70999 15.19 4.15 14.75 4.59L14 5.33999C13.87 5.46999 13.8 5.72001 13.84 5.89001L14.05 6.82001C14.22 7.57001 13.83 7.84999 13.16 7.46999L12.25 6.93C12.09 6.84 11.82 6.84 11.66 6.93L10.75 7.46999C10.08 7.84999 9.68999 7.56001 9.85999 6.82001L10.07 5.89001C10.11 5.72001 10.04 5.46999 9.90999 5.33999L9.15999 4.59C8.71999 4.15 8.86999 3.70999 9.47999 3.60999L10.45 3.44C10.61 3.42 10.8 3.28 10.87 3.13L11.4 2.07C11.69 1.5 12.23 1.5 12.52 2.07Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="summary-details">
            <span class="summary-label">Total Paid</span>
            <span class="summary-value">{{ formatAmount(totalPaid) }}</span>
          </div>
        </div>
      </div>

      <!-- No Invoices State -->
      <div v-if="invoices.length === 0" class="empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="40" stroke="#bfbfbf" stroke-width="3" opacity="0.3"/>
            <path d="M50 30V50M50 65H50.01" stroke="#bfbfbf" stroke-width="4" stroke-linecap="round"/>
          </svg>
        </div>
        <h2>No Invoices Yet</h2>
        <p>Your invoice history will appear here once you complete your trial periods and billing begins.</p>
      </div>

      <!-- Invoices List -->
      <div v-else class="payments-list">
        <div class="list-header">
          <h2>Invoice History</h2>
          <div class="filter-tabs">
            <button 
              :class="{ active: filter === 'all' }" 
              @click="filter = 'all'"
            >
              All
            </button>
            <button 
              :class="{ active: filter === 'unpaid' }" 
              @click="filter = 'unpaid'"
            >
              Unpaid
            </button>
            <button 
              :class="{ active: filter === 'paid' }" 
              @click="filter = 'paid'"
            >
              Paid
            </button>
          </div>
        </div>

        <div class="payment-items">
          <div 
            v-for="item in filteredInvoices" 
            :key="item.invoice.id"
            class="payment-item"
          >
            <div class="payment-course">
              <div class="course-icon">
                {{ getCoursesInitial(item) }}
              </div>
              <div class="course-details">
                <h3>{{ getCoursesText(item) }}</h3>
                <p>{{ item.term.name }}</p>
                <p class="invoice-number">Invoice #{{ item.invoice.invoiceNumber }}</p>
              </div>
            </div>

            <div class="payment-info">
              <div class="info-row">
                <span class="info-label">Amount:</span>
                <span class="info-value amount">{{ formatAmount(item.invoice.total) }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Due Date:</span>
                <span class="info-value">{{ formatDate(item.invoice.dueDate) }}</span>
              </div>
              <div v-if="item.invoice.paidAt" class="info-row">
                <span class="info-label">Paid On:</span>
                <span class="info-value">{{ formatDate(item.invoice.paidAt) }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Items:</span>
                <span class="info-value">{{ item.lineItems.length }} course(s)</span>
              </div>
            </div>

            <div class="payment-actions">
              <span :class="['status-badge', item.invoice.status]">
                {{ getStatusText(item.invoice.status) }}
              </span>
              <button 
                v-if="paymentApi.needsPayment(item.invoice) && item.invoice.stripeInvoiceId"
                @click="viewInvoice(item.invoice.id)"
                class="btn-pay"
              >
                Pay Now
              </button>
              <button 
                v-else-if="item.invoice.stripeInvoiceId"
                @click="viewInvoice(item.invoice.id)"
                class="btn-view"
              >
                View Invoice
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { paymentApi, type InvoiceWithDetails } from '@/api/payments';

const router = useRouter();
const invoices = ref<InvoiceWithDetails[]>([]);
const loading = ref(true);
const filter = ref<'all' | 'paid' | 'unpaid'>('all');

const paidCount = computed(() => 
  invoices.value.filter(inv => inv.invoice.status === 'paid').length
);

const unpaidCount = computed(() => 
  invoices.value.filter(inv => paymentApi.needsPayment(inv.invoice)).length
);

const totalPaid = computed(() => 
  invoices.value
    .filter(inv => inv.invoice.status === 'paid')
    .reduce((sum, inv) => sum + inv.invoice.total, 0)
);

const filteredInvoices = computed(() => {
  if (filter.value === 'all') return invoices.value;
  if (filter.value === 'paid') {
    return invoices.value.filter(inv => inv.invoice.status === 'paid');
  }
  // unpaid = sent or overdue
  return invoices.value.filter(inv => paymentApi.needsPayment(inv.invoice));
});

onMounted(async () => {
  await loadInvoices();
});

async function loadInvoices() {
  loading.value = true;
  try {
    invoices.value = await paymentApi.getStudentInvoices();
  } catch (error) {
    console.error('Failed to load invoices:', error);
  } finally {
    loading.value = false;
  }
}

async function viewInvoice(invoiceId: string) {
  try {
    const urls = await paymentApi.getInvoiceDetails(invoiceId);
    if (urls.invoiceUrl) {
      window.open(urls.invoiceUrl, '_blank');
    } else {
      alert('Invoice URL not available');
    }
  } catch (error) {
    alert('Failed to load invoice');
    console.error('Failed to load invoice:', error);
  }
}

function formatAmount(amount: number): string {
  return paymentApi.formatCurrency(amount);
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getStatusText(status: string): string {
  const statusMap: Record<string, string> = {
    draft: 'Draft',
    sent: 'Pending',
    paid: 'Paid',
    overdue: 'Overdue',
    cancelled: 'Cancelled',
  };
  return statusMap[status] || status;
}

function getCoursesInitial(item: InvoiceWithDetails): string {
  if (item.lineItems.length === 0) return '?';
  return item.lineItems[0].subject.name.charAt(0).toUpperCase();
}

function getCoursesText(item: InvoiceWithDetails): string {
  if (item.lineItems.length === 0) return 'No courses';
  if (item.lineItems.length === 1) {
    return item.lineItems[0].subject.name;
  }
  return `${item.lineItems.length} Courses`;
}

function goBack() {
  router.back();
}
</script>

<style scoped>
/* All existing styles remain the same, just add: */

.invoice-number {
  font-size: 11px;
  color: #999;
  margin-top: 2px;
}

.status-badge.sent {
  background: #fff3e0;
  color: #ff9800;
}

.status-badge.draft {
  background: #f5f5f5;
  color: #757575;
}

.status-badge.overdue {
  background: #fdf2f2;
  color: #c53030;
}

.status-badge.cancelled {
  background: #f5f5f5;
  color: #999;
}

.payments-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px;
}

.page-header {
  margin-bottom: 32px;
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.btn-back {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 10px;
  color: #727272;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-back:hover {
  border-color: #bfbfbf;
  background: #fafafa;
}

.btn-back svg {
  width: 20px;
  height: 20px;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: #333;
  margin: 0;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80px 20px;
  gap: 16px;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #f0f0f0;
  border-top-color: #83322e;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Summary Cards */
.summary-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.summary-card {
  background: white;
  border-radius: 15px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.summary-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.summary-icon svg {
  width: 28px;
  height: 28px;
}

.summary-icon.total {
  background: #f0f7ff;
  color: #3498db;
}

.summary-icon.paid {
  background: #f0f7f1;
  color: #2d7a3f;
}

.summary-icon.unpaid {
  background: #fdf2f2;
  color: #c53030;
}

.summary-icon.amount {
  background: #fff3e0;
  color: #ff9800;
}

.summary-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-label {
  font-size: 12px;
  color: #727272;
}

.summary-value {
  font-size: 24px;
  font-weight: 700;
  color: #333;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 80px 20px;
  background: white;
  border-radius: 15px;
}

.empty-icon {
  width: 120px;
  height: 120px;
  margin: 0 auto 24px;
}

.empty-state h2 {
  font-size: 24px;
  font-weight: 700;
  color: #333;
  margin: 0 0 12px 0;
}

.empty-state p {
  font-size: 16px;
  color: #727272;
  margin: 0;
}

/* Payments List */
.payments-list {
  background: white;
  border-radius: 15px;
  padding: 24px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.list-header h2 {
  font-size: 20px;
  font-weight: 700;
  color: #333;
  margin: 0;
}

.filter-tabs {
  display: flex;
  gap: 8px;
  background: #fafafa;
  padding: 4px;
  border-radius: 10px;
}

.filter-tabs button {
  padding: 8px 16px;
  background: transparent;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #727272;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-tabs button.active {
  background: white;
  color: #83322e;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.payment-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.payment-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  background: #fafafa;
  border-radius: 12px;
  transition: all 0.2s;
  gap: 24px;
}

.payment-item:hover {
  background: #f5f5f5;
}

.payment-course {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 200px;
}

.course-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  background: linear-gradient(135deg, #83322e 0%, #a94442 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  flex-shrink: 0;
}

.course-details h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 4px 0;
}

.course-details p {
  font-size: 12px;
  color: #727272;
  margin: 0;
}

.payment-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-label {
  font-size: 13px;
  color: #727272;
}

.info-value {
  font-size: 13px;
  font-weight: 600;
  color: #333;
}

.info-value.amount {
  color: #83322e;
  font-size: 16px;
}

.payment-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.status-badge {
  font-size: 12px;
  font-weight: 600;
  padding: 6px 14px;
  border-radius: 12px;
}

.status-badge.paid {
  background: #f0f7f1;
  color: #2d7a3f;
}

.status-badge.unpaid {
  background: #fdf2f2;
  color: #c53030;
}

.btn-pay,
.btn-view {
  padding: 10px 20px;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-pay {
  background: #83322e;
  color: white;
}

.btn-pay:hover {
  background: #6b2825;
  transform: translateY(-1px);
}

.btn-view {
  background: white;
  color: #83322e;
  border: 1px solid #83322e;
}

.btn-view:hover {
  background: #fafafa;
}

@media (max-width: 900px) {
  .payment-item {
    flex-direction: column;
    align-items: stretch;
  }

  .payment-course,
  .payment-info,
  .payment-actions {
    min-width: 100%;
  }

  .payment-actions {
    justify-content: space-between;
  }
}
</style>