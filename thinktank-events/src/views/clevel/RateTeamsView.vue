<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useEventsStore } from '@/stores/events'
import { useTeamsStore } from '@/stores/teams'
import LoadingSkeleton from '@/components/LoadingSkeleton.vue'
import EmptyState from '@/components/EmptyState.vue'

const props = defineProps<{ id: string }>()

const router = useRouter()
const auth = useAuthStore()
const eventsStore = useEventsStore()
const teamsStore = useTeamsStore()

const { currentUser } = storeToRefs(auth)
const { isLoading } = storeToRefs(teamsStore)

const event = computed(() => eventsStore.getEventById(props.id))
const teams = computed(() => teamsStore.getTeamsByEvent(props.id))

const stats = computed(() => {
  const total = teams.value.length
  const rated = teams.value.filter((t) => t.rated).length
  return { total, rated, pending: total - rated }
})

const topRated = computed(() => {
  return [...teams.value]
    .filter((t) => t.rated)
    .sort((a, b) => (b.averageScore ?? 0) - (a.averageScore ?? 0))
    .slice(0, 3)
})

function openTeam(teamId: string) {
  router.push({
    name: 'judge-rate-team',
    params: { id: props.id, teamId },
  })
}
</script>

<template>
  <div class="rate">
    <!-- Hero banner -->
    <header class="hero">
      <div>
        <RouterLink :to="{ name: 'home' }" class="back-link">
          <i class="pi pi-arrow-left"></i>
          หน้าหลัก
        </RouterLink>
        <span class="hero__overline">
          <i class="pi pi-star-fill"></i>
          C-Level Rating · {{ event?.dateLabel }}
        </span>
        <h1>{{ event?.title }}</h1>
        <p class="hero__sub">
          สวัสดี {{ currentUser?.nickname }} · ให้คะแนนทีมที่นำเสนอ
          3 เกณฑ์หลัก · ระบบจะรวมคะแนนแบบเรียลไทม์
        </p>
      </div>

      <div class="hero__stats">
        <div class="big-stat">
          <span class="big-stat__value">{{ stats.rated }}</span>
          <span class="big-stat__total">/ {{ stats.total }}</span>
          <span class="big-stat__label">ทีมที่ให้คะแนนแล้ว</span>
        </div>
        <div class="progress-bar">
          <div
            class="progress-bar__fill"
            :style="{
              width: stats.total ? `${(stats.rated / stats.total) * 100}%` : '0%',
            }"
          ></div>
        </div>
      </div>
    </header>

    <div class="layout">
      <!-- Team list -->
      <section class="list">
        <header class="list__head">
          <h2>
            <i class="pi pi-list"></i>
            ทีมที่ต้องให้คะแนน
          </h2>
          <span class="badge">{{ stats.pending }} ทีมรอ</span>
        </header>

        <LoadingSkeleton v-if="isLoading" variant="row" :count="4" />
        <EmptyState
          v-else-if="teams.length === 0"
          icon="pi-users"
          title="ยังไม่มีทีม"
          description="ทีมจะถูกสร้างโดยทีม HR ก่อนเริ่มงาน"
        />

        <ul v-else class="team-grid">
          <li
            v-for="team in teams"
            :key="team.id"
            class="team-card"
            :style="{ '--team-color': team.colorToken }"
            @click="openTeam(team.id)"
          >
            <div class="team-card__cover">
              <i class="pi pi-users"></i>
            </div>
            <div class="team-card__body">
              <div class="team-card__head">
                <h3>{{ team.name }}</h3>
                <span
                  v-if="team.rated"
                  class="status status--rated"
                  title="ให้คะแนนแล้ว"
                >
                  <i class="pi pi-check-circle"></i>
                  ให้คะแนนแล้ว
                </span>
                <span v-else class="status status--pending">
                  <i class="pi pi-clock"></i>
                  รอ
                </span>
              </div>
              <p class="team-card__topic">{{ team.topic }}</p>
              <div class="team-card__meta">
                <span class="members">
                  <i class="pi pi-user"></i>
                  {{ team.members.length }} คน
                </span>
                <span v-if="team.averageScore" class="score">
                  <i class="pi pi-star-fill"></i>
                  {{ team.averageScore.toFixed(1) }} / 5
                </span>
              </div>
            </div>
            <div class="team-card__action">
              <span>
                {{ team.rated ? 'แก้ไขคะแนน' : 'ให้คะแนน' }}
              </span>
              <i class="pi pi-arrow-right"></i>
            </div>
          </li>
        </ul>
      </section>

      <!-- Leaderboard -->
      <aside class="side">
        <section class="panel">
          <header class="panel__head">
            <h3>
              <i class="pi pi-trophy"></i>
              Top 3 ปัจจุบัน
            </h3>
            <small>อัปเดตตามคะแนนที่ให้แล้ว</small>
          </header>
          <EmptyState
            v-if="topRated.length === 0"
            icon="pi-star"
            title="ยังไม่มีคะแนน"
            description="ให้คะแนนทีมแรกเพื่อดู leaderboard"
          />
          <ol v-else class="leaderboard">
            <li
              v-for="(team, idx) in topRated"
              :key="team.id"
              :data-rank="idx + 1"
            >
              <span class="rank">{{ idx + 1 }}</span>
              <div class="rank-info">
                <strong>{{ team.name }}</strong>
                <small>{{ team.topic }}</small>
              </div>
              <span class="rank-score">
                <i class="pi pi-star-fill"></i>
                {{ team.averageScore?.toFixed(1) }}
              </span>
            </li>
          </ol>
        </section>

        <section class="panel panel--tip">
          <i class="pi pi-info-circle"></i>
          <div>
            <strong>เกณฑ์การให้คะแนน</strong>
            <ul>
              <li><i class="pi pi-sparkles"></i> Creativity — ความคิดสร้างสรรค์</li>
              <li><i class="pi pi-cog"></i> Feasibility — ความเป็นไปได้</li>
              <li><i class="pi pi-comment"></i> Presentation — การนำเสนอ</li>
            </ul>
          </div>
        </section>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.rate {
  max-width: 1280px;
  margin: 0 auto;
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

/* Hero */
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: var(--space-5);
  padding: var(--space-6);
  border-radius: var(--radius-xl);
  background: linear-gradient(
    135deg,
    var(--color-role-clevel) 0%,
    color-mix(in srgb, var(--color-role-clevel) 75%, black) 100%
  );
  color: var(--color-text-inverse);
  box-shadow: var(--shadow-md);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-body-sm);
  color: color-mix(in srgb, var(--color-text-inverse) 85%, transparent);
  margin-bottom: var(--space-2);
}

.back-link:hover {
  color: var(--color-text-inverse);
}

.hero__overline {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  letter-spacing: var(--tracking-wider);
  text-transform: uppercase;
  font-weight: var(--weight-semibold);
  color: color-mix(in srgb, var(--color-text-inverse) 85%, transparent);
}

.hero h1 {
  margin-top: var(--space-2);
  font-size: var(--text-h1);
  font-weight: var(--weight-bold);
  letter-spacing: var(--tracking-tight);
}

.hero__sub {
  margin-top: var(--space-2);
  font-size: var(--text-body-md);
  color: color-mix(in srgb, var(--color-text-inverse) 90%, transparent);
  max-width: 52ch;
}

.hero__stats {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-5);
  background: color-mix(in srgb, var(--color-text-inverse) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--color-text-inverse) 25%, transparent);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(8px);
}

.big-stat {
  display: flex;
  align-items: baseline;
  gap: var(--space-1);
  flex-wrap: wrap;
}

.big-stat__value {
  font-size: var(--text-display-sm);
  font-weight: var(--weight-bold);
  line-height: 1;
}

.big-stat__total {
  font-size: var(--text-h3);
  opacity: 0.7;
}

.big-stat__label {
  width: 100%;
  font-size: var(--text-body-sm);
  color: color-mix(in srgb, var(--color-text-inverse) 85%, transparent);
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: color-mix(in srgb, var(--color-text-inverse) 20%, transparent);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-bar__fill {
  height: 100%;
  background: var(--color-text-inverse);
  transition: width var(--duration-slow) var(--ease-out);
}

/* Layout */
.layout {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: var(--space-5);
}

/* List */
.list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.list__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.list__head h2 {
  font-size: var(--text-h3);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.list__head i {
  color: var(--color-primary);
}

.badge {
  background: var(--color-primary-subtle);
  color: var(--color-primary-dark);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
}

.team-grid {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--space-4);
}

.team-card {
  --team-color: var(--color-primary);
  display: flex;
  flex-direction: column;
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition:
    transform var(--duration-normal) var(--ease-out),
    box-shadow var(--duration-normal) var(--ease-out),
    border-color var(--duration-fast);
}

.team-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--team-color);
}

.team-card__cover {
  height: 80px;
  background: linear-gradient(
    135deg,
    var(--team-color) 0%,
    color-mix(in srgb, var(--team-color) 70%, black) 100%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-inverse);
}

.team-card__cover i {
  font-size: 32px;
  opacity: 0.9;
}

.team-card__body {
  padding: var(--space-4);
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.team-card__head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-2);
}

.team-card h3 {
  font-size: var(--text-body-lg);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
}

.status {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 2px var(--space-2);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  flex-shrink: 0;
}

.status--rated {
  background: var(--color-success-subtle);
  color: var(--color-success-dark);
}

.status--pending {
  background: var(--color-warning-subtle);
  color: var(--color-warning-dark);
}

.team-card__topic {
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
}

.team-card__meta {
  margin-top: auto;
  display: flex;
  gap: var(--space-3);
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.team-card__meta .score {
  color: var(--color-warning-dark);
  font-weight: var(--weight-semibold);
}

.team-card__action {
  padding: var(--space-3) var(--space-4);
  background: var(--color-bg-secondary);
  border-top: 1px solid var(--color-border-light);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: var(--text-body-sm);
  color: var(--team-color);
  font-weight: var(--weight-semibold);
}

/* Side panels */
.side {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.panel {
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-sm);
}

.panel__head {
  margin-bottom: var(--space-3);
}

.panel__head h3 {
  font-size: var(--text-body-lg);
  font-weight: var(--weight-bold);
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.panel__head i {
  color: var(--color-warning-dark);
}

.panel__head small {
  display: block;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  margin-top: var(--space-1);
}

/* Leaderboard */
.leaderboard {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.leaderboard li {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
}

.leaderboard li[data-rank='1'] {
  background: color-mix(in srgb, var(--color-warning) 15%, transparent);
}

.rank {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-full);
  background: var(--color-text-secondary);
  color: var(--color-text-inverse);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--weight-bold);
  font-size: var(--text-body-sm);
  flex-shrink: 0;
}

.leaderboard li[data-rank='1'] .rank {
  background: var(--color-warning);
}

.leaderboard li[data-rank='2'] .rank {
  background: var(--color-gray-500);
}

.leaderboard li[data-rank='3'] .rank {
  background: var(--color-primary-dark);
}

.rank-info {
  flex: 1;
  min-width: 0;
}

.rank-info strong {
  display: block;
  color: var(--color-text-primary);
  font-size: var(--text-body-sm);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rank-info small {
  display: block;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rank-score {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-warning-dark);
  font-weight: var(--weight-bold);
  font-size: var(--text-body-sm);
}

/* Tip panel */
.panel--tip {
  display: flex;
  gap: var(--space-3);
  background: var(--color-info-subtle);
  border-color: var(--color-info);
}

.panel--tip > i {
  font-size: 24px;
  color: var(--color-info-dark);
  flex-shrink: 0;
}

.panel--tip strong {
  display: block;
  color: var(--color-info-dark);
  font-weight: var(--weight-semibold);
  margin-bottom: var(--space-2);
}

.panel--tip ul {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.panel--tip li {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-body-sm);
  color: var(--color-info-dark);
}

.panel--tip li i {
  color: var(--color-info);
  width: 20px;
}

@media (max-width: 1024px) {
  .hero {
    grid-template-columns: 1fr;
  }
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
