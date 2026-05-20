<template>
  <div class="time-edit-picker">
    <div class="picker-header">
      <h3>{{ title }}</h3>
      <p class="helper-text">{{ subtitle }}</p>
      <div v-if="originalTime" class="legend">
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
            'hovering': isSlotHovering(day.value, hour),
            'original': isSlotOriginal(day.value, hour)
          }]"
          :data-day="day.value"
          :data-hour="hour"
        >
          <span v-if="isSlotSelected(day.value, hour) && hour === selectedStartHour" class="slot-label">
            {{ formatDuration() }}
          </span>
          <span v-else-if="isSlotOriginal(day.value, hour) && hour === originalStartHour && showOriginal" class="slot-label original-label">
            Original
          </span>
        </div>
      </div>
    </div>

    <div class="selection-summary">
      <div v-if="originalTime && showOriginal" class="summary-item">
        <strong>Original:</strong>
        {{ getDayLabel(originalTime.dayOfWeek) }}
        at {{ originalTime.startTime }}
        ({{ formatDuration() }})
      </div>
      <div v-if="selectedDay" class="summary-item new-time">
        <strong>New Time:</strong>
        {{ daysOfWeek.find(d => d.value === selectedDay)?.label }}
        at {{ formatHour(selectedStartHour) }}
        ({{ formatDuration() }})
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'

interface TimeSlot {
  dayOfWeek: DayOfWeek
  startTime: string
  durationMinutes: number
}

interface Props {
  modelValue?: TimeSlot
  originalTime?: TimeSlot | null
  title?: string
  subtitle?: string
  minHour?: number
  maxHour?: number
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Select Time Slot',
  subtitle: 'Click on a day and drag to select the time slot',
  minHour: 8,
  maxHour: 20,
})

const emit = defineEmits<{
  'update:modelValue': [value: TimeSlot]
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

// Original time tracking
const showOriginal = computed(() => !!props.originalTime)
const originalStartHour = computed(() => {
  if (!props.originalTime) return null
  return parseInt(props.originalTime.startTime.split(':')[0])
})
const originalEndHour = computed(() => {
  if (!props.originalTime || originalStartHour.value === null) return null
  return originalStartHour.value + Math.floor(props.originalTime.durationMinutes / 60)
})
const originalDuration = computed(() => {
  if (!props.originalTime) return ''
  const durationHours = props.originalTime.durationMinutes / 60
  if (durationHours === 1) return '1 hour'
  if (durationHours < 1) return `${props.originalTime.durationMinutes} min`
  const hours = Math.floor(durationHours)
  const minutes = props.originalTime.durationMinutes - (hours * 60)
  if (minutes === 0) return `${hours} hours`
  return `${hours}h ${minutes}m`
})

// Initialize with modelValue if provided
watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    selectedDay.value = newValue.dayOfWeek
    selectedStartHour.value = parseInt(newValue.startTime.split(':')[0])
    selectedEndHour.value = selectedStartHour.value + Math.floor(newValue.durationMinutes / 60)
  }
}, { immediate: true })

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

const isSlotOriginal = (day: DayOfWeek, hour: number): boolean => {
  if (!props.originalTime || !showOriginal.value) return false
  if (props.originalTime.dayOfWeek !== day) return false
  if (originalStartHour.value === null || originalEndHour.value === null) return false
  return hour >= originalStartHour.value && hour < originalEndHour.value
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

// In your script section
const getDayLabel = (day: string) => {
  return daysOfWeek.find(d => d.value === day)?.label || 'Unknown'
}

</script>

<style scoped>
.time-edit-picker {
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

.week-grid {
  display: grid;
  grid-template-columns: 80px repeat(7, 1fr);
  gap: 1px;
  background: #e4e4e4;
  border: 1px solid #e4e4e4;
  border-radius: 6px;
  overflow: hidden;
  user-select: none;
}

.time-column {
  display: flex;
  flex-direction: column;
}

.time-header,
.day-header {
  background: #f8f9fa;
  padding: 12px 8px;
  font-weight: 600;
  font-size: 13px;
  color: #666;
  text-align: center;
  border-bottom: 2px solid #e4e4e4;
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
  transition: all 0.15s;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid transparent;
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

.time-slot.hovering {
  background: #a94442;
  opacity: 0.7;
  border: 2px solid #a94442;
}

/* Override original styling when selected */
.time-slot.selected.original {
  background: #82312d;
  border: 2px solid #82312d;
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
  z-index: 10;
}

.original-label {
  color: #666;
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

  .legend {
    flex-direction: column;
    gap: 8px;
  }
}
</style>
