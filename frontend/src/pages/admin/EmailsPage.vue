<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Emails</h1>
      <p class="page-subtitle">Manage email communications</p>
    </div>
    <div class="email-layout">
      <!-- Sidebar -->
      <div class="email-sidebar">
        <button class="compose-btn" @click="showCompose = true">
          <svg viewBox="0 0 20 20" fill="none">
            <path d="M10 4V16M4 10H16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          Compose
        </button>

        <nav class="email-nav">
          <button
            v-for="folder in folders"
            :key="folder.id"
            :class="['nav-item', { active: activeFolder === folder.id }]"
            @click="activeFolder = folder.id"
          >
            <component :is="folder.icon" class="nav-icon" />
            <span class="nav-label">{{ folder.name }}</span>
            <span v-if="folder.count" class="nav-count">{{ folder.count }}</span>
          </button>
        </nav>
      </div>

      <!-- Email List -->
      <div class="email-list">
        <div class="list-header">
          <div class="select-all">
            <input type="checkbox" v-model="selectAll" @change="toggleSelectAll" />
            <span>Select All</span>
          </div>
          <div class="list-actions">
            <button class="list-action" title="Archive">
              <svg viewBox="0 0 20 20" fill="none">
                <path d="M3 7L10 12L17 7" stroke="currentColor" stroke-width="1.5"/>
                <path d="M3 5C3 3.89543 3.89543 3 5 3H15C16.1046 3 17 3.89543 17 5V15C17 16.1046 16.1046 17 15 17H5C3.89543 17 3 16.1046 3 15V5Z" stroke="currentColor" stroke-width="1.5"/>
              </svg>
            </button>
            <button class="list-action" title="Delete">
              <svg viewBox="0 0 20 20" fill="none">
                <path d="M4 6H16M6 6V16C6 17.1046 6.89543 18 8 18H12C13.1046 18 14 17.1046 14 16V6M8 6V4C8 3.44772 8.44772 3 9 3H11C11.5523 3 12 3.44772 12 4V6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>
            <button class="list-action" title="Mark as read">
              <svg viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="2" stroke="currentColor" stroke-width="1.5"/>
                <path d="M2 10C2 10 5 4 10 4C15 4 18 10 18 10C18 10 15 16 10 16C5 16 2 10 2 10Z" stroke="currentColor" stroke-width="1.5"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="email-items">
          <div
            v-for="email in filteredEmails"
            :key="email.id"
            :class="['email-item', { unread: !email.read, selected: selectedEmails.includes(email.id) }]"
            @click="selectEmail(email)"
          >
            <input
              type="checkbox"
              :checked="selectedEmails.includes(email.id)"
              @click.stop="toggleEmail(email.id)"
            />
            <div class="email-sender">
              <div class="sender-avatar">{{ email.sender.charAt(0) }}</div>
              <span class="sender-name">{{ email.sender }}</span>
            </div>
            <div class="email-content">
              <span class="email-subject">{{ email.subject }}</span>
              <span class="email-preview">{{ email.preview }}</span>
            </div>
            <span class="email-time">{{ email.time }}</span>
          </div>
        </div>

        <div v-if="filteredEmails.length === 0" class="empty-state">
          <svg viewBox="0 0 64 64" fill="none">
            <path d="M8 20C8 16.6863 10.6863 14 14 14H50C53.3137 14 56 16.6863 56 20V44C56 47.3137 53.3137 50 50 50H14C10.6863 50 8 47.3137 8 44V20Z" stroke="#afafaf" stroke-width="2"/>
            <path d="M8 20L32 34L56 20" stroke="#afafaf" stroke-width="2"/>
          </svg>
          <h3>No emails</h3>
          <p>Your {{ folders.find(f => f.id === activeFolder)?.name.toLowerCase() }} is empty.</p>
        </div>
      </div>
    </div>

    <!-- Compose Modal -->
    <div v-if="showCompose" class="modal-overlay" @click.self="showCompose = false">
      <div class="compose-modal">
        <div class="modal-header">
          <h2>New Message</h2>
          <button class="close-btn" @click="showCompose = false">
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-field">
            <label>To</label>
            <input type="email" placeholder="recipient@example.com" />
          </div>
          <div class="form-field">
            <label>Subject</label>
            <input type="text" placeholder="Email subject" />
          </div>
          <div class="form-field">
            <label>Message</label>
            <textarea rows="10" placeholder="Write your message..."></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showCompose = false">Cancel</button>
          <button class="btn-primary">Send Email</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'

const activeFolder = ref('inbox')
const showCompose = ref(false)
const selectAll = ref(false)
const selectedEmails = ref<number[]>([])

// Icon components
const InboxIcon = {
  render() {
    return h('svg', { viewBox: '0 0 20 20', fill: 'none' }, [
      h('path', { d: 'M3 7L10 12L17 7', stroke: 'currentColor', 'stroke-width': '1.5' }),
      h('path', { d: 'M3 5C3 3.89543 3.89543 3 5 3H15C16.1046 3 17 3.89543 17 5V15C17 16.1046 16.1046 17 15 17H5C3.89543 17 3 16.1046 3 15V5Z', stroke: 'currentColor', 'stroke-width': '1.5' })
    ])
  }
}

const SentIcon = {
  render() {
    return h('svg', { viewBox: '0 0 20 20', fill: 'none' }, [
      h('path', { d: 'M3 10L17 3L10 17L9 11L3 10Z', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linejoin': 'round' })
    ])
  }
}

const DraftIcon = {
  render() {
    return h('svg', { viewBox: '0 0 20 20', fill: 'none' }, [
      h('path', { d: 'M4 4C4 2.89543 4.89543 2 6 2H14C15.1046 2 16 2.89543 16 4V16C16 17.1046 15.1046 18 14 18H6C4.89543 18 4 17.1046 4 16V4Z', stroke: 'currentColor', 'stroke-width': '1.5' }),
      h('path', { d: 'M7 6H13M7 10H13M7 14H10', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' })
    ])
  }
}

const TrashIcon = {
  render() {
    return h('svg', { viewBox: '0 0 20 20', fill: 'none' }, [
      h('path', { d: 'M4 6H16M6 6V16C6 17.1046 6.89543 18 8 18H12C13.1046 18 14 17.1046 14 16V6M8 6V4C8 3.44772 8.44772 3 9 3H11C11.5523 3 12 3.44772 12 4V6', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round' })
    ])
  }
}

const folders = [
  { id: 'inbox', name: 'Inbox', icon: InboxIcon, count: 5 },
  { id: 'sent', name: 'Sent', icon: SentIcon, count: 0 },
  { id: 'drafts', name: 'Drafts', icon: DraftIcon, count: 2 },
  { id: 'trash', name: 'Trash', icon: TrashIcon, count: 0 },
]

interface Email {
  id: number
  sender: string
  subject: string
  preview: string
  time: string
  read: boolean
  folder: string
}

const emails = ref<Email[]>([
  { id: 1, sender: 'Jane Smith', subject: 'Class Schedule Update', preview: 'Hi, I wanted to let you know about the upcoming changes...', time: '10:30 AM', read: false, folder: 'inbox' },
  { id: 2, sender: 'John Doe', subject: 'Payment Confirmation', preview: 'Your payment has been processed successfully...', time: '9:15 AM', read: false, folder: 'inbox' },
  { id: 3, sender: 'Sarah Johnson', subject: 'New Student Registration', preview: 'A new student has registered for your Math class...', time: 'Yesterday', read: true, folder: 'inbox' },
  { id: 4, sender: 'Mike Chen', subject: 'Question about homework', preview: 'I have a question regarding the homework assignment...', time: 'Yesterday', read: true, folder: 'inbox' },
  { id: 5, sender: 'Admin', subject: 'Weekly Report', preview: 'Here is your weekly activity summary...', time: 'Dec 12', read: true, folder: 'inbox' },
])

const filteredEmails = computed(() => {
  return emails.value.filter(e => e.folder === activeFolder.value)
})

function toggleSelectAll() {
  if (selectAll.value) {
    selectedEmails.value = filteredEmails.value.map(e => e.id)
  } else {
    selectedEmails.value = []
  }
}

function toggleEmail(id: number) {
  const index = selectedEmails.value.indexOf(id)
  if (index === -1) {
    selectedEmails.value.push(id)
  } else {
    selectedEmails.value.splice(index, 1)
  }
}

function selectEmail(email: Email) {
  email.read = true
}
</script>

<style scoped>
.page-container {
  max-width: 1400px;
  height: calc(100vh - 200px);
  min-height: 500px;
  padding: 24px 32px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-family: 'Inter', sans-serif;
  font-weight: 500;
  font-size: 36px;
  color: #000;
  letter-spacing: -1.8px;
  margin: 0 0 8px 0;
  line-height: 1.5;
}

.page-subtitle {
  font-family: 'Inter', sans-serif;
  font-weight: 400;
  font-size: 16px;
  color: rgba(0, 0, 0, 0.65);
  margin: 0;
}

.email-layout {
  display: flex;
  gap: 24px;
  height: 100%;
}

/* Sidebar */
.email-sidebar {
  width: 200px;
  flex-shrink: 0;
}

.compose-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 12px 16px;
  background: #000;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  margin-bottom: 24px;
}

.compose-btn:hover {
  background: #333;
}

.compose-btn svg {
  width: 18px;
  height: 18px;
}

.email-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: none;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  color: #727272;
  cursor: pointer;
  text-align: left;
  width: 100%;
}

.nav-item:hover {
  background: #f2f2f2;
  color: #000;
}

.nav-item.active {
  background: #f2f2f2;
  color: #000;
  font-weight: 500;
}

.nav-icon {
  width: 18px;
  height: 18px;
}

.nav-label {
  flex: 1;
}

.nav-count {
  background: #82312d;
  color: white;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 10px;
}

/* Email List */
.email-list {
  flex: 1;
  background: white;
  border: 1px solid #e4e4e4;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #e4e4e4;
  background: #fafafa;
}

.select-all {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #727272;
}

.select-all input {
  width: 16px;
  height: 16px;
}

.list-actions {
  display: flex;
  gap: 8px;
}

.list-action {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 4px;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #727272;
}

.list-action:hover {
  background: #e4e4e4;
  color: #000;
}

.list-action svg {
  width: 18px;
  height: 18px;
}

.email-items {
  flex: 1;
  overflow-y: auto;
}

.email-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid #f2f2f2;
  cursor: pointer;
}

.email-item:hover {
  background: #fafafa;
}

.email-item.unread {
  background: #f8f8ff;
}

.email-item.unread .sender-name,
.email-item.unread .email-subject {
  font-weight: 600;
}

.email-item.selected {
  background: #e8f4fd;
}

.email-item input {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.email-sender {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 180px;
}

.sender-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #82312d 0%, #a94442 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.sender-name {
  font-size: 14px;
  color: #000;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.email-content {
  flex: 1;
  min-width: 0;
  display: flex;
  gap: 8px;
}

.email-subject {
  font-size: 14px;
  color: #000;
  white-space: nowrap;
}

.email-preview {
  font-size: 14px;
  color: #727272;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.email-time {
  font-size: 12px;
  color: #727272;
  white-space: nowrap;
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-state svg {
  width: 64px;
  height: 64px;
  margin-bottom: 16px;
}

.empty-state h3 {
  font-size: 16px;
  font-weight: 500;
  color: #000;
  margin: 0 0 8px;
}

.empty-state p {
  font-size: 14px;
  color: #727272;
  margin: 0;
}

/* Compose Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.compose-modal {
  background: white;
  border-radius: 8px;
  width: 600px;
  max-width: 90vw;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e4e4e4;
}

.modal-header h2 {
  font-size: 18px;
  font-weight: 500;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: #727272;
}

.close-btn:hover {
  color: #000;
}

.close-btn svg {
  width: 20px;
  height: 20px;
}

.modal-body {
  padding: 24px;
  flex: 1;
  overflow-y: auto;
}

.form-field {
  margin-bottom: 16px;
}

.form-field label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: #727272;
  margin-bottom: 6px;
}

.form-field input,
.form-field textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  font-size: 14px;
}

.form-field input:focus,
.form-field textarea:focus {
  outline: none;
  border-color: #000;
}

.form-field textarea {
  resize: vertical;
  min-height: 150px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #e4e4e4;
}

.btn-secondary {
  padding: 10px 20px;
  background: white;
  color: #000;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.btn-secondary:hover {
  border-color: #000;
}

.btn-primary {
  padding: 10px 20px;
  background: #000;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.btn-primary:hover {
  background: #333;
}

@media (max-width: 768px) {
  .email-layout {
    flex-direction: column;
  }

  .email-sidebar {
    width: 100%;
  }

  .email-nav {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .email-sender {
    min-width: auto;
  }

  .email-content {
    flex-direction: column;
    gap: 4px;
  }
}
</style>
