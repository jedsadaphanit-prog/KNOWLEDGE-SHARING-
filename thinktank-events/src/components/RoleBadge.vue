<script setup lang="ts">
import { computed } from 'vue'
import { ROLE_ICONS, ROLE_LABELS, ROLE_COLOR_VAR, type Role } from '@/types'

const props = defineProps<{
  role: Role
  size?: 'sm' | 'md'
}>()

const label = computed(() => ROLE_LABELS[props.role])
const icon = computed(() => ROLE_ICONS[props.role])
const color = computed(() => ROLE_COLOR_VAR[props.role])
</script>

<template>
  <span
    class="role-badge"
    :class="[`role-badge--${size ?? 'md'}`]"
    :style="{ '--badge-color': color }"
  >
    <i class="pi" :class="icon" aria-hidden="true"></i>
    <span>{{ label }}</span>
  </span>
</template>

<style scoped>
.role-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  background: color-mix(in srgb, var(--badge-color) 12%, transparent);
  color: var(--badge-color);
  font-size: var(--text-caption);
  font-weight: var(--weight-semibold);
  white-space: nowrap;
}

.role-badge--sm {
  font-size: var(--text-xs);
  padding: 2px var(--space-2);
}

.role-badge i {
  font-size: var(--text-caption);
}
</style>
