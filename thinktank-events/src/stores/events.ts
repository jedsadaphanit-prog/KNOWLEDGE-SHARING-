import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Event, Registration } from '@/types'

export const useEventsStore = defineStore('events', () => {
  const events = ref<Event[]>([])
  const registrations = ref<Registration[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const openEvents = computed(() =>
    events.value.filter(
      (e) => e.status === 'REGISTRATION_OPEN' || e.status === 'PUBLISHED',
    ),
  )

  async function fetchEvents() {
    if (events.value.length > 0) return
    isLoading.value = true
    error.value = null
    try {
      const [evRes, regRes] = await Promise.all([
        fetch('/data/events.json'),
        fetch('/data/registrations.json'),
      ])
      events.value = await evRes.json()
      registrations.value = await regRes.json()
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch'
    } finally {
      isLoading.value = false
    }
  }

  function getEventById(id: string): Event | undefined {
    return events.value.find((e) => e.id === id)
  }

  function getRegistrationsByEvent(eventId: string): Registration[] {
    return registrations.value.filter((r) => r.eventId === eventId)
  }

  function isUserRegistered(eventId: string, userId: string): boolean {
    return registrations.value.some(
      (r) => r.eventId === eventId && r.userId === userId,
    )
  }

  function addRegistration(reg: Registration) {
    registrations.value.push(reg)
    // Update count on event for realtime feel
    const event = events.value.find((e) => e.id === reg.eventId)
    if (event) event.registeredCount += 1
  }

  function checkIn(eventId: string, userId: string) {
    const reg = registrations.value.find(
      (r) => r.eventId === eventId && r.userId === userId,
    )
    if (reg && reg.status === 'CONFIRMED') {
      reg.status = 'CHECKED_IN'
      reg.checkedInAt = new Date().toISOString()
      return true
    }
    return false
  }

  return {
    events,
    registrations,
    openEvents,
    isLoading,
    error,
    fetchEvents,
    getEventById,
    getRegistrationsByEvent,
    isUserRegistered,
    addRegistration,
    checkIn,
  }
})
