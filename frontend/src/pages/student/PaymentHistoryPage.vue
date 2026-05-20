<!-- src/views/student/PaymentHistory.vue -->
<template>
  <div class="payment-history">
    <h1>Payment History</h1>

    <div v-if="loading" class="loading">Loading...</div>
    
    <div v-else-if="error" class="error">{{ error }}</div>
    
    <div v-else-if="payments.length === 0" class="empty-state">
      <p>No payment history yet.</p>
    </div>

    <div v-else class="payments-list">
      <div 
        v-for="payment in payments" 
        :key="payment.payment.id"
        class="payment-card"
        :class="payment.payment.status"
      >
        <div class="payment-header">
          <h3>{{ payment.course?.subject }}</h3>
          <span class="status-badge" :class="payment.payment.status">
            {{ payment.payment.status.toUpperCase() }}
          </span>
        </div>
        
        <div class="payment-details">
          <p><strong>Term:</strong> {{ payment.term?.name }}</p>
          <p><strong>Amount:</strong> ${{ formatAmount(payment.payment.amountDue) }}</p>
          <p><strong>Due Date:</strong> {{ formatDate(payment.payment.dueDate) }}</p>
          <p v-if="payment.payment.paidAt">
            <strong>Paid On:</strong> {{ formatDate(payment.payment.paidAt) }}
          </p>
        </div>

        <button 
          v-if="payment.payment.status === 'unpaid' && payment.payment.stripeInvoiceId"
          @click="viewInvoice(payment.payment.stripeInvoiceId)"
          class="btn-pay"
        >
          Pay Now
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

const payments = ref<any[]>([]);
const loading = ref(true);
const error = ref('');

const fetchPayments = async () => {
  try {
    loading.value = true;
    const response = await fetch('/api/student/payments', {
      credentials: 'include',
    });
    
    if (!response.ok) throw new Error('Failed to fetch payments');
    
    const data = await response.json();
    payments.value = data.payments;
  } catch (err: any) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const formatAmount = (amountInCents: number) => {
  return (amountInCents / 100).toFixed(2);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-AU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const viewInvoice = async (invoiceId: string) => {
  try {
    const response = await fetch(`/api/student/invoice/${invoiceId}`, {
      credentials: 'include',
    });
    const data = await response.json();
    
    if (data.invoiceUrl) {
      window.open(data.invoiceUrl, '_blank');
    }
  } catch (err) {
    console.error('Failed to get invoice URL:', err);
  }
};

onMounted(() => {
  fetchPayments();
});
</script>

<style scoped>
.payment-history {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

h1 {
  margin-bottom: 30px;
  color: #333;
}

.loading, .error, .empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
}

.error {
  color: #f44336;
}

.payments-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.payment-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.payment-card.paid {
  border-left: 4px solid #4CAF50;
}

.payment-card.unpaid {
  border-left: 4px solid #FF9800;
}

.payment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.payment-header h3 {
  margin: 0;
  color: #333;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: bold;
}

.status-badge.paid {
  background: #4CAF50;
  color: white;
}

.status-badge.unpaid {
  background: #FF9800;
  color: white;
}

.payment-details p {
  margin: 8px 0;
  color: #666;
}

.btn-pay {
  margin-top: 15px;
  background: #4CAF50;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.2s;
}

.btn-pay:hover {
  background: #45a049;
}
</style>