<!-- src/components/student/PaymentStatus.vue -->
<template>
  <div class="payment-status">
    <!-- Trial Period -->
    <div v-if="status?.status === 'trial'" class="status-card trial">
      <div class="status-header">
        <h3>🎓 Trial Period</h3>
      </div>
      <div class="status-body">
        <p class="progress-text">
          You've completed <strong>{{ status.lessonsAttended }}</strong> of 
          <strong>2</strong> free trial lessons
        </p>
        <div class="progress-bar">
          <div
            class="progress-fill"
            :style="{ width: `${((status.lessonsAttended || 0) / 2) * 100}%` }"
          ></div>
        </div>
        <p class="info-text">
          {{ status.lessonsRemaining }} trial lesson{{ status.lessonsRemaining !== 1 ? 's' : '' }} remaining
        </p>
        <p class="small-text">
          After your trial, you'll receive an invoice for the full term.
        </p>
      </div>
    </div>

    <!-- Unpaid Invoice -->
    <div v-else-if="status?.status === 'unpaid'" class="status-card unpaid">
      <div class="status-header">
        <h3>💳 Payment Required</h3>
      </div>
      <div class="status-body">
        <p class="amount">
          Amount Due: <strong>${{ formatAmount(status.amountDue) }}</strong>
        </p>
        <p class="due-date">
          Due: <strong>{{ formatDate(status.dueDate) }}</strong>
          <span v-if="isOverdue(status.dueDate)" class="overdue-badge">OVERDUE</span>
        </p>
        <button 
          v-if="status.stripeInvoiceId" 
          @click="viewInvoice"
          class="btn-primary"
        >
          View & Pay Invoice
        </button>
        <p class="small-text">
          An invoice has been sent to your email address.
        </p>
      </div>
    </div>

    <!-- Paid -->
    <div v-else-if="status?.status === 'paid'" class="status-card paid">
      <div class="status-header">
        <h3>✓ Payment Received</h3>
      </div>
      <div class="status-body">
        <p class="success-text">
          Thank you! Your payment has been received.
        </p>
        <p class="paid-info">
          Amount Paid: <strong>${{ formatAmount(status.amountDue) }}</strong>
        </p>
        <p class="paid-date">
          Paid on {{ formatDate(status.paidAt) }}
        </p>
      </div>
    </div>

    <!-- No Status -->
    <div v-else class="status-card">
      <p>No payment information available for this course.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

interface Props {
  classGroupId: string;
}

const props = defineProps<Props>();
const router = useRouter();

interface PaymentStatus {
  status: 'trial' | 'unpaid' | 'paid';
  lessonsAttended?: number;
  lessonsRemaining?: number;
  amountDue?: number;
  dueDate?: string;
  paidAt?: string;
  stripeInvoiceId?: string;
  invoiceId?: string;
}

const status = ref<PaymentStatus | null>(null);
const loading = ref(true);
const error = ref('');

const fetchPaymentStatus = async () => {
  try {
    loading.value = true;
    const response = await fetch(`/api/student/payment-status/${props.classGroupId}`, {
      credentials: 'include',
    });
    
    if (!response.ok) throw new Error('Failed to fetch payment status');
    
    const data = await response.json();
    status.value = data.status;
  } catch (err: any) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const formatAmount = (amountInCents?: number) => {
  if (!amountInCents) return '0.00';
  return (amountInCents / 100).toFixed(2);
};

const formatDate = (dateString?: string) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-AU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const isOverdue = (dueDate?: string) => {
  if (!dueDate) return false;
  return new Date(dueDate) < new Date();
};

const viewInvoice = async () => {
  if (!status.value?.invoiceId) return;
  
  try {
    const response = await fetch(`/api/student/invoices/${status.value.invoiceId}`, {
      credentials: 'include',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch invoice');
    }
    
    const data = await response.json();
    
    if (data.invoiceUrl) {
      window.open(data.invoiceUrl, '_blank');
    } else {
      alert('Invoice URL not available yet. Please try again later.');
    }
  } catch (err) {
    console.error('Failed to get invoice URL:', err);
    alert('Failed to load invoice. Please try again later.');
  }
};

onMounted(() => {
  fetchPaymentStatus();
});
</script>

<style scoped>
.payment-status {
  margin: 20px 0;
}

.status-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.status-card.trial {
  border-left: 4px solid #2196F3;
}

.status-card.unpaid {
  border-left: 4px solid #FF9800;
}

.status-card.paid {
  border-left: 4px solid #4CAF50;
}

.status-header h3 {
  margin: 0 0 15px 0;
  color: #333;
}

.status-body {
  color: #666;
}

.progress-text {
  margin-bottom: 10px;
  font-size: 16px;
}

.progress-bar {
  height: 10px;
  background: #e0e0e0;
  border-radius: 5px;
  overflow: hidden;
  margin: 15px 0;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #2196F3, #42A5F5);
  transition: width 0.3s ease;
}

.info-text {
  margin: 10px 0;
  font-size: 14px;
  color: #2196F3;
  font-weight: 500;
}

.small-text {
  margin-top: 10px;
  font-size: 13px;
  color: #999;
}

.amount {
  font-size: 24px;
  margin: 15px 0;
  color: #333;
}

.due-date {
  font-size: 16px;
  margin: 10px 0;
}

.overdue-badge {
  display: inline-block;
  margin-left: 10px;
  padding: 2px 8px;
  background: #f44336;
  color: white;
  border-radius: 3px;
  font-size: 12px;
  font-weight: bold;
}

.btn-primary {
  background: #4CAF50;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  margin: 15px 0;
  transition: background 0.2s;
}

.btn-primary:hover {
  background: #45a049;
}

.success-text {
  color: #4CAF50;
  font-size: 18px;
  margin-bottom: 15px;
}

.paid-info, .paid-date {
  margin: 10px 0;
  font-size: 14px;
}
</style>