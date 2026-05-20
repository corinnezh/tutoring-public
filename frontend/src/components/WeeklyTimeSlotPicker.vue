<template>
  <div class="weekly-time-slot-picker">
    <div class="picker-header">
      <h3>Select Weekly Time Slot</h3>
      <p class="helper-text">Click on a day and drag to select the time slot for your class</p>
    </div>

    <div class="week-grid">
      <div class="time-column">
        <div class="time-header">Time</div>
        <div
          v-for="hour in hours"
          :key="hour"
          class="time-label"
        >
          {{ formatHour(hour) }}
        </div>
      </div>

      <div
        v-for="day in daysOfWeek"
        :key="day.value"
        class="day-column"
        @mousedown="startSelection(day.value, $event)"
        @mousemove="updateSelection($event)"
        @mouseup="endSelection"
        @mouseleave="cancelIfDragging"
      >
        <div class="day-header">{{ day.label }}</div>
        <div
          v-for="hour in hours"
          :key="`${day.value}-${hour}`"
          :class="['time-slot', {
            'selected': isSlotSelected(day.value, hour),
            'hovering': isSlotHovering(day.value, hour)
          }]"
          :data-day="day.value"
          :data-hour="hour"
        >
          <span v-if="isSlotSelected(day.value, hour) && hour === selectedStartHour" class="slot-label">
            {{ formatDuration() }}
          </span>
        </div>
      </div>
    </div>

    <div v-if="selectedDay" class="selection-summary">
      <strong>Selected:</strong>
      {{ daysOfWeek.find(d => d.value === selectedDay)?.label }}
      at {{ formatHour(selectedStartHour) }}
      ({{ formatDuration() }})
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'

interface Props {
  modelValue?: {
    dayOfWeek: DayOfWeek
    startTime: string
    durationMinutes: number
  }
  minHour?: number
  maxHour?: number
  slotInterval?: number // in minutes (15, 30, 60)
}

const props = withDefaults(defineProps<Props>(), {
  minHour: 8,
  maxHour: 20,
  slotInterval: 15,
})

const emit = defineEmits<{
  'update:modelValue': [value: { dayOfWeek: DayOfWeek; startTime: string; durationMinutes: number }]
}>()

const daysOfWeek = [
  { label: 'Mon', value: 'monday' as DayOfWeek },
  { label: 'Tue', value: 'tuesday' as DayOfWeek },
  { label: 'Wed', value: 'wednesday' as DayOfWeek },
  { label: 'Thu', value: 'thursday' as DayOfWeek },
  { label: 'Fri', value: 'friday' as DayOfWeek },
  { label: 'Sat', value: 'saturday' as DayOfWeek },
  { label: 'Sun', value: 'sunday' as DayOfWeek },
]

const hours = computed(() => {
  const result = []
  for (let i = props.minHour; i <= props.maxHour; i++) {
    result.push(i)
  }
  return result
})

const isDragging = ref(false)
const selectedDay = ref<DayOfWeek | null>(props.modelValue?.dayOfWeek || null)
const selectedStartHour = ref<number>(
  props.modelValue ? parseInt(props.modelValue.startTime.split(':')[0]) : 9
)
const selectedEndHour = ref<number>(
  props.modelValue
    ? parseInt(props.modelValue.startTime.split(':')[0]) + Math.floor(props.modelValue.durationMinutes / 60)
    : 10
)
const hoverHour = ref<number | null>(null)
const dragStartHour = ref<number | null>(null)

const formatHour = (hour: number): string => {
  const period = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour
  return `${displayHour}:00 ${period}`
}

const formatDuration = (): string => {
  const durationHours = selectedEndHour.value - selectedStartHour.value
  if (durationHours === 1) return '1 hour'
  if (durationHours < 1) return `${durationHours * 60} min`
  const hours = Math.floor(durationHours)
  const minutes = (durationHours - hours) * 60
  if (minutes === 0) return `${hours} hours`
  return `${hours}h ${minutes}m`
}

const startSelection = (day: DayOfWeek, event: MouseEvent) => {
  const target = event.target as HTMLElement
  const slot = target.closest('.time-slot') as HTMLElement
  if (!slot) return

  const hour = parseInt(slot.dataset.hour || '0')
  isDragging.value = true
  selectedDay.value = day
  dragStartHour.value = hour
  selectedStartHour.value = hour
  selectedEndHour.value = hour + 1
  emitValue()
}

const updateSelection = (event: MouseEvent) => {
  if (!isDragging.value || !selectedDay.value) return

  const target = event.target as HTMLElement
  const slot = target.closest('.time-slot') as HTMLElement
  if (!slot) return

  const day = slot.dataset.day as DayOfWeek
  const hour = parseInt(slot.dataset.hour || '0')

  if (day !== selectedDay.value) return

  hoverHour.value = hour

  if (dragStartHour.value !== null) {
    if (hour >= dragStartHour.value) {
      selectedStartHour.value = dragStartHour.value
      selectedEndHour.value = hour + 1
    } else {
      selectedStartHour.value = hour
      selectedEndHour.value = dragStartHour.value + 1
    }
  }
}

const endSelection = () => {
  if (isDragging.value) {
    isDragging.value = false
    dragStartHour.value = null
    hoverHour.value = null
    emitValue()
  }
}

const cancelIfDragging = () => {
  hoverHour.value = null
}

const isSlotSelected = (day: DayOfWeek, hour: number): boolean => {
  if (!selectedDay.value || selectedDay.value !== day) return false
  return hour >= selectedStartHour.value && hour < selectedEndHour.value
}

const isSlotHovering = (day: DayOfWeek, hour: number): boolean => {
  if (!isDragging.value || !selectedDay.value || selectedDay.value !== day) return false
  if (hoverHour.value === null || dragStartHour.value === null) return false

  const start = Math.min(dragStartHour.value, hoverHour.value)
  const end = Math.max(dragStartHour.value, hoverHour.value)

  return hour >= start && hour <= end
}

const emitValue = () => {
  if (!selectedDay.value) return

  const hours = String(selectedStartHour.value).padStart(2, '0')
  const durationMinutes = (selectedEndHour.value - selectedStartHour.value) * 60

  emit('update:modelValue', {
    dayOfWeek: selectedDay.value,
    startTime: `${hours}:00`,
    durationMinutes,
  })
}
</script>

<style scoped>
.weekly-time-slot-picker {
  background: white;
  border-radius: 12px;
  padding: 24px;
  border: 1px solid #e0e0e0;
}

.picker-header {
  margin-bottom: 20px;
}

.picker-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.helper-text {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.week-grid {
  display: grid;
  grid-template-columns: 80px repeat(7, 1fr);
  gap: 1px;
  background: #e0e0e0;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  user-select: none;
}

.time-column {
  display: flex;
  flex-direction: column;
}

.time-header,
.day-header {
  background: #f5f5f5;
  padding: 12px 8px;
  font-weight: 600;
  font-size: 14px;
  color: #666;
  text-align: center;
  border-bottom: 2px solid #e0e0e0;
}

.time-label {
  background: #fafafa;
  padding: 8px 4px;
  font-size: 11px;
  color: #999;
  text-align: right;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.day-column {
  display: flex;
  flex-direction: column;
  cursor: pointer;
}

.time-slot {
  background: white;
  height: 40px;
  transition: background-color 0.15s;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.time-slot:hover {
  background: #f0f7ff;
}

.time-slot.selected {
  background: #82312d;
  color: white;
}

.time-slot.hovering {
  background: #a94442;
  opacity: 0.7;
}

.slot-label {
  font-size: 11px;
  font-weight: 600;
  color: white;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  white-space: nowrap;
  pointer-events: none;
}

.selection-summary {
  margin-top: 20px;
  padding: 12px 16px;
  background: #f0f7ff;
  border-radius: 8px;
  font-size: 14px;
  color: #333;
}

.selection-summary strong {
  color: #82312d;
}

@media (max-width: 768px) {
  .week-grid {
    grid-template-columns: 60px repeat(7, minmax(40px, 1fr));
    font-size: 12px;
  }

  .time-label {
    font-size: 10px;
  }

  .day-header {
    font-size: 12px;
    padding: 8px 4px;
  }

  .time-slot {
    height: 30px;
  }
}
</style>
