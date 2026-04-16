import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Role, User } from '@/types'

const STORAGE_KEY = 'thinktank:currentUserId'

const DEFAULT_BY_ROLE: Record<Role, string> = {
  EMPLOYEE: 'usr-emp-001',
  HR: 'usr-hr-001',
  C_LEVEL: 'usr-ceo-001',
}

export const useAuthStore = defineStore('auth', () => {
  const users = ref<User[]>([])
  const currentUserId = ref<string>(
    localStorage.getItem(STORAGE_KEY) ?? 'usr-emp-001',
  )
  const isLoading = ref(false)

  const currentUser = computed<User | null>(
    () => users.value.find((u) => u.id === currentUserId.value) ?? null,
  )

  const currentRole = computed<Role>(
    () => currentUser.value?.role ?? 'EMPLOYEE',
  )

  const isEmployee = computed(() => currentRole.value === 'EMPLOYEE')
  const isHR = computed(() => currentRole.value === 'HR')
  const isCLevel = computed(() => currentRole.value === 'C_LEVEL')

  async function fetchUsers() {
    if (users.value.length > 0) return
    isLoading.value = true
    try {
      const res = await fetch('/data/users.json')
      users.value = await res.json()
    } finally {
      isLoading.value = false
    }
  }

  function setUser(userId: string) {
    currentUserId.value = userId
    localStorage.setItem(STORAGE_KEY, userId)
  }

  function switchRole(role: Role) {
    const target = users.value.find((u) => u.role === role)
    if (target) {
      setUser(target.id)
    } else {
      setUser(DEFAULT_BY_ROLE[role])
    }
  }

  return {
    users,
    currentUser,
    currentUserId,
    currentRole,
    isEmployee,
    isHR,
    isCLevel,
    isLoading,
    fetchUsers,
    setUser,
    switchRole,
  }
})
