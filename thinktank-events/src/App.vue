<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, RouterView } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useEventsStore } from '@/stores/events'
import { useTeamsStore } from '@/stores/teams'
import AppLayout from '@/layouts/AppLayout.vue'
import MobileLayout from '@/layouts/MobileLayout.vue'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'

const route = useRoute()
const auth = useAuthStore()
const events = useEventsStore()
const teams = useTeamsStore()

const layout = computed(() => route.meta.layout ?? 'app')

onMounted(async () => {
  await Promise.all([
    auth.fetchUsers(),
    events.fetchEvents(),
    teams.fetchTeams(),
  ])
})
</script>

<template>
  <MobileLayout v-if="layout === 'mobile'">
    <RouterView />
  </MobileLayout>
  <AppLayout v-else>
    <RouterView />
  </AppLayout>

  <Toast position="top-right" />
  <ConfirmDialog />
</template>
