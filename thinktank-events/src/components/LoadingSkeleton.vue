<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'card' | 'row' | 'line'
    count?: number
  }>(),
  { variant: 'card', count: 3 },
)
</script>

<template>
  <div class="skeleton-group">
    <div
      v-for="i in count"
      :key="i"
      class="skeleton"
      :class="`skeleton--${variant}`"
    >
      <div class="shimmer shimmer--block" v-if="variant === 'card'"></div>
      <div class="shimmer shimmer--title"></div>
      <div class="shimmer shimmer--text"></div>
      <div v-if="variant !== 'line'" class="shimmer shimmer--text short"></div>
    </div>
  </div>
</template>

<style scoped>
.skeleton-group {
  display: grid;
  gap: var(--space-4);
}

.skeleton--card {
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.skeleton--row {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3);
  border-bottom: 1px solid var(--color-border-light);
}

.shimmer {
  background: linear-gradient(
    90deg,
    var(--color-gray-200) 25%,
    var(--color-gray-100) 50%,
    var(--color-gray-200) 75%
  );
  background-size: 200% 100%;
  border-radius: var(--radius-sm);
  animation: shimmer 1.5s infinite;
}

.shimmer--block {
  height: 140px;
  border-radius: var(--radius-md);
}

.shimmer--title {
  height: 20px;
  width: 60%;
}

.shimmer--text {
  height: 14px;
  width: 100%;
}

.shimmer--text.short {
  width: 40%;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
