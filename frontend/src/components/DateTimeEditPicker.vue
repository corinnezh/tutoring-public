<template>
  <div class="datetime-edit-picker">
    <div class="picker-header">
      <h3>{{ title }}</h3>
      <p class="helper-text">{{ subtitle }}</p>
      <div v-if="originalDateTime" class="legend">
        <div class="legend-item">
          <div class="legend-marker original"></div>
          <span>Original Time</span>
        </div>
        <div class="legend-item">
          <div class="legend-marker new"></div>
          <span>New Time</span>
        </div>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Date</label>
        <input
          v-model="selectedDate"
          type="date"
          @change="emitValue"
        />
      </div>
      <div class="form-group">
        <label>Duration (minutes)</label>
        <input
          v-model.number="selectedDuration"
          type="number"
          min="15"
          step="15"
          @change="emitValue"
        />
      </div>
    </div>

    <div class="time-grid">
      <div
        v-for="hour in hours"
        :key="hour"
        class="hour-row"
      >
        <div class="hour-label">{{ formatHour(hour) }}</div>
        <div class="time-slots">
          <div
            v-for="slot in getSlotsForHour(hour)"
            :key="slot.value"
            :class="['time-slot', {
              'selected': isSlotSelected(slot.value),
              'original': isSlotOriginal(slot.value)
            }]"
            @click="selectSlot(slot.value)"
          >
            <span class="slot-time">{{ slot.label }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="selection-summary">
      <div v-if="originalDateTime && showOriginal" class="summary-item">
        <strong>Original:</strong>
        {{ formatDateTime(originalDateTime) }}
        ({{ originalDuration }})
      </div>
      <div v-if="selectedDate && selectedTime" class="summary-item new-time">
        <strong>New Time:</strong>
        {{ formatDateTime(selectedDate + 'T' + selectedTime) }}
        ({{ selectedDuration }} min)
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface Props {
  modelValue?: string // ISO datetime string
  durationMinutes?: number
  originalDateTime?: string | null
  originalDuration?: number
  title?: string
  subtitle?: string
  minHour?: number
  maxHour?: number
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Select Session Time',
  subtitle: 'Choose a new date and time for this session',
  minHour: 8,
  maxHour: 20,
  durationMinutes: 60,
  originalDuration: 60,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:durationMinutes': [value: number]
}>()

const selectedDate = ref('')
const selectedTime = ref('')
const selectedDuration = ref(props.durationMinutes)

const showOriginal = computed(() => !!props.originalDateTime)

const hours = computed(() => {
  const result = []
  for (let i = props.minHour; i < props.maxHour; i++) {
    result.push(i)
  }
  return result
})

// Initialize from modelValue
watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    const date = new Date(newValue)
    selectedDate.value = date.toISOString().split('T')[0]
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    selectedTime.value = `${hours}:${minutes}`
  }
}, { immediate: true })

watch(() => props.durationMinutes, (newValue) => {
  selectedDuration.value = newValue
}, { immediate: true })

const getSlotsForHour = (hour: number) => {
  return [
    { value: `${String(hour).padStart(2, '0')}:00`, label: ':00' },
    { value: `${String(hour).padStart(2, '0')}:15`, label: ':15' },
    { value: `${String(hour).padStart(2, '0')}:30`, label: ':30' },
    { value: `${String(hour).padStart(2, '0')}:45`, label: ':45' },
  ]
}

const formatHour = (hour: number): string => {
  const period = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
  return `${displayHour} ${period}`
}

const formatDateTime = (dateTime: string): string => {
  const date = new Date(dateTime)
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const selectSlot = (time: string) => {
  selectedTime.value = time
  emitValue()
}

const isSlotSelected = (time: string): boolean => {
  return selectedTime.value === time
}

const isSlotOriginal = (time: string): boolean => {
  if (!props.originalDateTime || !showOriginal.value) return false
  const origDate = new Date(props.originalDateTime)
  const origHours = String(origDate.getHours()).padStart(2, '0')
  const origMinutes = String(origDate.getMinutes()).padStart(2, '0')
  const origTime = `${origHours}:${origMinutes}`

  const origDateStr = origDate.toISOString().split('T')[0]
  return selectedDate.value === origDateStr && time === origTime
}

const emitValue = () => {
  if (!selectedDate.value || !selectedTime.value) return

  const dateTime = `${selectedDate.value}T${selectedTime.value}:00`
  emit('update:modelValue', dateTime)
  emit('update:durationMinutes', selectedDuration.value)
}
</script>

<style scoped>
.datetime-edit-picker {
  background: white;
  border-radius: 8px;
  padding: 20px;
}

.picker-header {
  margin-bottom: 20px;
}

.picker-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #000;
  margin: 0 0 8px 0;
}

.helper-text {
  font-size: 13px;
  color: #727272;
  margin: 0 0 12px 0;
}

.legend {
  display: flex;
  gap: 24px;
  margin-top: 12px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #333;
}

.legend-marker {
  width: 24px;
  height: 3px;
  border-radius: 2px;
}

.legend-marker.original {
  border: 2px dashed #999;
  background: transparent;
  height: 0;
}

.legend-marker.new {
  background: #82312d;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-size: 14px;
  font-weight: 600;
  color: #000;
  margin-bottom: 8px;
}

.form-group input {
  padding: 10px 12px;
  border: 1px solid #e4e4e4;
  border-radius: 4px;
  font-size: 14px;
}

.form-group input:focus {
  outline: none;
  border-color: #82312d;
}

.time-grid {
  border: 1px solid #e4e4e4;
  border-radius: 6px;
  overflow: hidden;
  max-height: 400px;
  overflow-y: auto;
}

.hour-row {
  display: flex;
  border-bottom: 1px solid #e4e4e4;
}

.hour-row:last-child {
  border-bottom: none;
}

.hour-label {
  width: 80px;
  padding: 12px;
  background: #f8f9fa;
  border-right: 1px solid #e4e4e4;
  display: flex;
  align-items: center;
  font-size: 13px;
  font-weight: 600;
  color: #666;
}

.time-slots {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  background: #e4e4e4;
}

.time-slot {
  background: white;
  padding: 12px 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.15s;
  position: relative;
}

.time-slot:hover {
  background: #f8f9fa;
}

.time-slot.original {
  border: 2px dashed #999;
  background: #f5f5f5;
}

.time-slot.selected {
  background: #82312d;
  color: white;
  border: 2px solid #82312d;
}

.time-slot.selected.original {
  background: #82312d;
  border: 2px solid #82312d;
}

.slot-time {
  font-size: 13px;
  font-weight: 500;
}

.selection-summary {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.summary-item {
  padding: 10px 14px;
  background: #f8f9fa;
  border-radius: 6px;
  font-size: 14px;
  color: #333;
  border: 1px solid #e4e4e4;
}

.summary-item.new-time {
  background: #fff3f0;
  border-color: #82312d;
}

.summary-item strong {
  color: #82312d;
  margin-right: 8px;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }

  .time-slots {
    grid-template-columns: repeat(2, 1fr);
  }

  .hour-label {
    width: 60px;
    font-size: 12px;
  }

  .legend {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
