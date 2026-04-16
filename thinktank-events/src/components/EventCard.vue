<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import type { Event } from '@/types'

const props = defineProps<{
  event: Event
}>()

const statusLabel = computed(() => {
  switch (props.event.status) {
    case 'REGISTRATION_OPEN':
      return 'เปิดรับลงทะเบียน'
    case 'PUBLISHED':
      return 'ประกาศแล้ว'
    case 'ACTIVE':
      return 'กำลังจัดงาน'
    case 'CLOSED':
      return 'ปิดแล้ว'
    case 'DRAFT':
      return 'แบบร่าง'
    default:
      return props.event.status
  }
})

const statusTone = computed(() => {
  switch (props.event.status) {
    case 'REGISTRATION_OPEN':
      return 'open'
    case 'CLOSED':
      return 'closed'
    default:
      return 'neutral'
  }
})

const capacityPct = computed(() =>
  Math.min(
    100,
    Math.round((props.event.registeredCount / props.event.capacity) * 100),
  ),
)
</script>

<template>
  <RouterLink :to="{ name: 'event-detail', params: { id: event.id } }" class="card">
    <div class="card__cover">
      <i class="pi" :class="event.heroIcon" aria-hidden="true"></i>
    </div>

    <div class="card__body">
      <div class="card__head">
        <span class="overline">{{ event.subtitle }}</span>
        <span class="status" :data-tone="statusTone">
          <i class="pi pi-circle-fill"></i>
          {{ statusLabel }}
        </span>
      </div>
      <h3>{{ event.title }}</h3>

      <div class="meta">
        <span><i class="pi pi-calendar"></i> {{ event.dateLabel }}</span>
        <span><i class="pi pi-map-marker"></i> {{ event.location }}</span>
      </div>

      <div class="capacity">
        <div class="capacity__bar">
          <div class="capacity__fill" :style="{ width: `${capacityPct}%` }"></div>
        </div>
        <span class="capacity__text">
          <strong>{{ event.registeredCount }}</strong> / {{ event.capacity }} คน
        </span>
      </div>
    </div>

    <div class="card__foot">
      <span>ดูรายละเอียด</span>
      <i class="pi pi-arrow-right"></i>
    </div>
  </RouterLink>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition:
    transform var(--duration-normal) var(--ease-out),
    box-shadow var(--duration-normal) var(--ease-out),
    border-color var(--duration-fast);
  color: var(--color-text-primary);
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--color-primary);
}

.card__cover {
  aspect-ratio: 16 / 10;
  background: linear-gradient(
    135deg,
    var(--color-primary) 0%,
    var(--color-primary-dark) 100%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-inverse);
}

.card__cover i {
  font-size: 72px;
  opacity: 0.9;
  filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.2));
}

.card__body {
  padding: var(--space-5);
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.card__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-2);
}

.overline {
  font-size: var(--text-xs);
  letter-spacing: var(--tracking-wider);
  text-transform: uppercase;
  color: var(--color-text-secondary);
  font-weight: var(--weight-medium);
}

.status {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  padding: 2px var(--space-2);
  border-radius: var(--radius-full);
}

.status i {
  font-size: 8px;
}

.status[data-tone='open'] {
  background: var(--color-success-subtle);
  color: var(--color-success-dark);
}

.status[data-tone='closed'] {
  background: var(--color-gray-200);
  color: var(--color-gray-700);
}

.status[data-tone='neutral'] {
  background: var(--color-info-subtle);
  color: var(--color-info-dark);
}

.card h3 {
  font-size: var(--text-h4);
  font-weight: var(--weight-bold);
  line-height: var(--leading-snug);
}

.meta {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
}

.meta i {
  margin-right: var(--space-1);
  color: var(--color-primary);
}

.capacity {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin-top: auto;
}

.capacity__bar {
  width: 100%;
  height: 6px;
  background: var(--color-gray-200);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.capacity__fill {
  height: 100%;
  background: var(--color-primary);
  transition: width var(--duration-slow) var(--ease-out);
}

.capacity__text {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.card__foot {
  padding: var(--space-3) var(--space-5);
  border-top: 1px solid var(--color-border-light);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: var(--text-body-sm);
  color: var(--color-primary);
  font-weight: var(--weight-semibold);
}
</style>
