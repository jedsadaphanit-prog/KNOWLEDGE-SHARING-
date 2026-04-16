<script setup lang="ts">
import AppLayout from './AppLayout.vue'
</script>

<template>
  <AppLayout>
    <div class="mobile-wrap">
      <div class="phone-frame">
        <slot />
      </div>
      <aside class="mobile-hint">
        <i class="pi pi-info-circle"></i>
        <div>
          <strong>Employee flow</strong>
          <p>Mobile-first design · frame แสดงขนาด iPhone 14 Pro (390×844)</p>
        </div>
      </aside>
    </div>
  </AppLayout>
</template>

<style scoped>
.mobile-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-6);
  padding: var(--space-6) var(--space-3);
  min-height: 100%;
}

.phone-frame {
  width: 100%;
  max-width: 430px;
  background: var(--color-bg-primary);
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-xl);
  display: flex;
  flex-direction: column;
  min-height: 720px;
}

.mobile-hint {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background: var(--color-info-subtle);
  border-radius: var(--radius-md);
  color: var(--color-info-dark);
  font-size: var(--text-body-sm);
  max-width: 430px;
}

.mobile-hint i {
  font-size: 20px;
  flex-shrink: 0;
}

.mobile-hint strong {
  display: block;
  color: var(--color-text-primary);
  font-weight: var(--weight-semibold);
}

.mobile-hint p {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  margin-top: 2px;
}

@media (min-width: 768px) {
  .phone-frame {
    min-height: 844px;
    border: 10px solid var(--color-secondary);
    border-radius: 36px;
  }
}
</style>
