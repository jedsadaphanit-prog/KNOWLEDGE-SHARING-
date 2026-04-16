<script setup lang="ts">
withDefaults(
  defineProps<{
    icon?: string
    title: string
    description?: string
    ctaLabel?: string
  }>(),
  { icon: 'pi-inbox' },
)

defineEmits<{ action: [] }>()
</script>

<template>
  <div class="empty">
    <div class="empty__icon">
      <i class="pi" :class="icon" aria-hidden="true"></i>
    </div>
    <h3>{{ title }}</h3>
    <p v-if="description">{{ description }}</p>
    <button v-if="ctaLabel" type="button" class="empty__cta" @click="$emit('action')">
      {{ ctaLabel }}
    </button>
  </div>
</template>

<style scoped>
.empty {
  padding: var(--space-12) var(--space-6);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
}

.empty__icon {
  width: 96px;
  height: 96px;
  border-radius: var(--radius-full);
  background: var(--color-primary-subtle);
  color: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: var(--space-2);
}

.empty__icon i {
  font-size: 40px;
}

.empty h3 {
  font-size: var(--text-h4);
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
}

.empty p {
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
  max-width: 420px;
}

.empty__cta {
  margin-top: var(--space-3);
  background: var(--color-primary);
  color: var(--color-text-inverse);
  border: none;
  padding: var(--space-3) var(--space-6);
  height: var(--size-btn-md);
  border-radius: var(--radius-md);
  font-family: inherit;
  font-size: var(--text-body-sm);
  font-weight: var(--weight-semibold);
  transition: background var(--duration-fast);
}

.empty__cta:hover {
  background: var(--color-primary-hover);
}
</style>
