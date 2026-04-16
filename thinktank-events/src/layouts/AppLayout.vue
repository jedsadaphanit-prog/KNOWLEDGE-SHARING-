<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import RoleBadge from '@/components/RoleBadge.vue'
import Select from 'primevue/select'
import {
  ROLE_LABELS,
  ROLE_ICONS,
  type Role,
} from '@/types'

const auth = useAuthStore()
const { currentUser, currentRole } = storeToRefs(auth)

const roleOptions: { value: Role; label: string; icon: string }[] = [
  { value: 'EMPLOYEE', label: ROLE_LABELS.EMPLOYEE, icon: ROLE_ICONS.EMPLOYEE },
  { value: 'HR', label: ROLE_LABELS.HR, icon: ROLE_ICONS.HR },
  { value: 'C_LEVEL', label: ROLE_LABELS.C_LEVEL, icon: ROLE_ICONS.C_LEVEL },
]

const selectedRole = computed({
  get: () => currentRole.value,
  set: (role: Role) => auth.switchRole(role),
})
</script>

<template>
  <div class="app-layout">
    <header class="top-bar">
      <RouterLink :to="{ name: 'home' }" class="brand">
        <span class="brand__mark">RF</span>
        <span class="brand__name">Thinktank</span>
      </RouterLink>

      <nav class="top-nav">
        <RouterLink :to="{ name: 'home' }" class="top-nav__link">
          <i class="pi pi-home"></i>
          <span>หน้าหลัก</span>
        </RouterLink>
      </nav>

      <div class="top-bar__right">
        <Select
          v-model="selectedRole"
          :options="roleOptions"
          option-label="label"
          option-value="value"
          aria-label="สลับบทบาท"
          class="role-select"
        >
          <template #value="{ value }">
            <span class="role-select__value">
              <i class="pi" :class="ROLE_ICONS[value as Role]"></i>
              <span>{{ ROLE_LABELS[value as Role] }}</span>
            </span>
          </template>
          <template #option="{ option }">
            <span class="role-select__option">
              <i class="pi" :class="option.icon"></i>
              <span>{{ option.label }}</span>
            </span>
          </template>
        </Select>

        <div v-if="currentUser" class="user-chip">
          <RoleBadge :role="currentUser.role" size="sm" />
          <div class="avatar">{{ currentUser.avatarInitials }}</div>
        </div>
      </div>
    </header>

    <main class="app-body">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-bg-tertiary);
}

.top-bar {
  height: var(--size-topbar);
  padding: 0 var(--space-6);
  background: var(--color-bg-primary);
  border-bottom: 1px solid var(--color-border-light);
  display: flex;
  align-items: center;
  gap: var(--space-6);
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  box-shadow: var(--shadow-xs);
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-primary);
  font-size: var(--text-h4);
  font-weight: var(--weight-bold);
}

.brand__mark {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: var(--color-text-inverse);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-body-sm);
  font-weight: var(--weight-bold);
}

.top-nav {
  display: flex;
  gap: var(--space-4);
}

.top-nav__link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-secondary);
  font-size: var(--text-body-sm);
  font-weight: var(--weight-medium);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  transition: all var(--duration-fast);
}

.top-nav__link:hover {
  background: var(--color-primary-subtle);
  color: var(--color-primary-dark);
}

.top-bar__right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

/* Role Select */
.role-select {
  min-width: 200px;
}

.role-select :deep(.p-select) {
  height: 40px;
  border-radius: var(--radius-md);
}

.role-select__value,
.role-select__option {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-body-sm);
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
}

.role-select__value i,
.role-select__option i {
  font-size: 14px;
  color: var(--color-primary);
}

.user-chip {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  background: var(--color-primary);
  color: var(--color-text-inverse);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-body-sm);
  font-weight: var(--weight-bold);
}

.app-body {
  flex: 1;
  width: 100%;
}

@media (max-width: 768px) {
  .top-bar {
    padding: 0 var(--space-3);
    gap: var(--space-3);
  }

  .brand__name,
  .top-nav {
    display: none;
  }

  .role-select {
    min-width: 160px;
  }
}
</style>
