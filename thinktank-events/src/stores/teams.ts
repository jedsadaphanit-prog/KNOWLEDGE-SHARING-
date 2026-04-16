import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Team, TeamRating } from '@/types'

export const useTeamsStore = defineStore('teams', () => {
  const teams = ref<Team[]>([])
  const ratings = ref<TeamRating[]>([])
  const isLoading = ref(false)

  const ratedCount = computed(
    () => teams.value.filter((t) => t.rated).length,
  )

  async function fetchTeams() {
    if (teams.value.length > 0) return
    isLoading.value = true
    try {
      const res = await fetch('/data/teams.json')
      teams.value = await res.json()
    } finally {
      isLoading.value = false
    }
  }

  function getTeamById(id: string): Team | undefined {
    return teams.value.find((t) => t.id === id)
  }

  function getTeamsByEvent(eventId: string): Team[] {
    return teams.value.filter((t) => t.eventId === eventId)
  }

  function submitRating(rating: TeamRating) {
    // Upsert
    const existing = ratings.value.findIndex(
      (r) => r.teamId === rating.teamId,
    )
    if (existing >= 0) {
      ratings.value[existing] = rating
    } else {
      ratings.value.push(rating)
    }
    // Mark team as rated
    const team = teams.value.find((t) => t.id === rating.teamId)
    if (team) {
      team.rated = true
      team.averageScore =
        (rating.creativity + rating.feasibility + rating.presentation) / 3
    }
  }

  function getRating(teamId: string): TeamRating | undefined {
    return ratings.value.find((r) => r.teamId === teamId)
  }

  return {
    teams,
    ratings,
    ratedCount,
    isLoading,
    fetchTeams,
    getTeamById,
    getTeamsByEvent,
    submitRating,
    getRating,
  }
})
