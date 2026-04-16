<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useTeamsStore } from '@/stores/teams'
import { useEventsStore } from '@/stores/events'
import { useToast } from 'primevue/usetoast'
import Dialog from 'primevue/dialog'
import Textarea from 'primevue/textarea'
import { RATING_CRITERIA, type TeamRating } from '@/types'

const props = defineProps<{ id: string; teamId: string }>()

const router = useRouter()
const toast = useToast()
const teamsStore = useTeamsStore()
const eventsStore = useEventsStore()

const event = computed(() => eventsStore.getEventById(props.id))
const team = computed(() => teamsStore.getTeamById(props.teamId))
const existing = computed(() => teamsStore.getRating(props.teamId))

const scores = reactive<{
  creativity: number
  feasibility: number
  presentation: number
}>({
  creativity: existing.value?.creativity ?? 0,
  feasibility: existing.value?.feasibility ?? 0,
  presentation: existing.value?.presentation ?? 0,
})

const comment = ref('')

const average = computed(() => {
  const total = scores.creativity + scores.feasibility + scores.presentation
  return total / 3
})

const isValid = computed(
  () =>
    scores.creativity > 0 &&
    scores.feasibility > 0 &&
    scores.presentation > 0,
)

const showConfirm = ref(false)
const showSuccess = ref(false)

function setScore(criterion: 'creativity' | 'feasibility' | 'presentation', value: number) {
  scores[criterion] = value
}

function openConfirm() {
  if (!isValid.value) return
  showConfirm.value = true
}

function submit() {
  if (!team.value) return
  const rating: TeamRating = {
    teamId: team.value.id,
    creativity: scores.creativity,
    feasibility: scores.feasibility,
    presentation: scores.presentation,
    submittedAt: new Date().toISOString(),
  }
  teamsStore.submitRating(rating)
  showConfirm.value = false
  showSuccess.value = true
  toast.add({
    severity: 'success',
    summary: 'ส่งคะแนนเรียบร้อย',
    detail: `${team.value.name} · เฉลี่ย ${average.value.toFixed(1)} / 5`,
    life: 2500,
  })
}

function closeSuccessAndBack() {
  showSuccess.value = false
  router.push({ name: 'judge-rate', params: { id: props.id } })
}

function goNextTeam() {
  showSuccess.value = false
  const all = teamsStore.getTeamsByEvent(props.id)
  const nextPending = all.find((t) => !t.rated && t.id !== props.teamId)
  if (nextPending) {
    router.replace({
      name: 'judge-rate-team',
      params: { id: props.id, teamId: nextPending.id },
    })
  } else {
    router.push({ name: 'judge-rate', params: { id: props.id } })
  }
}

function getCriterionScore(id: 'creativity' | 'feasibility' | 'presentation') {
  return scores[id]
}
</script>

<template>
  <div v-if="team && event" class="rate-detail">
    <!-- Header -->
    <header class="page-head">
      <RouterLink
        :to="{ name: 'judge-rate', params: { id: props.id } }"
        class="back-link"
      >
        <i class="pi pi-arrow-left"></i>
        กลับไปรายการทีม
      </RouterLink>
    </header>

    <div class="layout">
      <!-- Team info -->
      <section class="team-hero" :style="{ '--team-color': team.colorToken }">
        <div class="team-hero__badge">
          <i class="pi pi-users"></i>
          <span>Team</span>
        </div>
        <h1>{{ team.name }}</h1>
        <p class="team-hero__topic">
          <i class="pi pi-lightbulb"></i>
          {{ team.topic }}
        </p>

        <div class="member-list">
          <strong>
            <i class="pi pi-user"></i>
            สมาชิก ({{ team.members.length }})
          </strong>
          <ul>
            <li v-for="m in team.members" :key="m">
              <span class="dot-member"></span>
              {{ m }}
            </li>
          </ul>
        </div>

        <div v-if="existing" class="prev-badge">
          <i class="pi pi-info-circle"></i>
          <span>
            คุณให้คะแนนทีมนี้แล้ว · เฉลี่ย
            <strong>{{ (team.averageScore ?? 0).toFixed(1) }}</strong> ·
            กำลังแก้ไข
          </span>
        </div>
      </section>

      <!-- Rating form -->
      <section class="rate-panel">
        <header class="rate-panel__head">
          <span class="overline">
            <i class="pi pi-star-fill"></i>
            การให้คะแนน · 1-5 ดาว
          </span>
          <h2>ประเมิน 3 เกณฑ์หลัก</h2>
        </header>

        <div class="criteria">
          <article
            v-for="c in RATING_CRITERIA"
            :key="c.id"
            class="criterion"
          >
            <div>
              <strong>
                <i
                  class="pi"
                  :class="{
                    'pi-sparkles': c.id === 'creativity',
                    'pi-cog': c.id === 'feasibility',
                    'pi-comment': c.id === 'presentation',
                  }"
                ></i>
                {{ c.label }}
              </strong>
              <p>{{ c.description }}</p>
            </div>
            <div class="stars" role="radiogroup" :aria-label="c.label">
              <button
                v-for="n in 5"
                :key="n"
                type="button"
                class="star"
                :class="{ 'is-active': n <= getCriterionScore(c.id) }"
                :aria-label="`${n} ดาว`"
                @click="setScore(c.id, n)"
              >
                <i
                  class="pi"
                  :class="n <= getCriterionScore(c.id) ? 'pi-star-fill' : 'pi-star'"
                ></i>
              </button>
              <span class="star-value">
                {{ getCriterionScore(c.id) || '-' }} / 5
              </span>
            </div>
          </article>
        </div>

        <!-- Avg preview -->
        <div class="average">
          <span>คะแนนเฉลี่ย</span>
          <strong>{{ isValid ? average.toFixed(1) : '-' }}</strong>
          <small>/ 5</small>
        </div>

        <!-- Optional comment -->
        <div class="comment">
          <label for="comment">
            <i class="pi pi-comment"></i>
            ความคิดเห็นเพิ่มเติม (ไม่บังคับ)
          </label>
          <Textarea
            id="comment"
            v-model="comment"
            rows="3"
            placeholder="จุดเด่น · จุดควรพัฒนา · ข้อแนะนำ"
            auto-resize
          />
        </div>

        <footer class="rate-panel__foot">
          <RouterLink
            :to="{ name: 'judge-rate', params: { id: props.id } }"
            class="btn btn--outline"
          >
            <i class="pi pi-times"></i>
            ยกเลิก
          </RouterLink>
          <button
            type="button"
            class="btn btn--primary"
            :disabled="!isValid"
            @click="openConfirm"
          >
            <i class="pi pi-check"></i>
            ส่งคะแนน
          </button>
        </footer>
      </section>
    </div>

    <!-- Confirm Dialog -->
    <Dialog
      v-model:visible="showConfirm"
      modal
      :header="`ยืนยันการให้คะแนน · ${team.name}`"
      :style="{ width: '480px' }"
    >
      <div class="confirm-body">
        <div class="summary-row" v-for="c in RATING_CRITERIA" :key="c.id">
          <span>
            <i
              class="pi"
              :class="{
                'pi-sparkles': c.id === 'creativity',
                'pi-cog': c.id === 'feasibility',
                'pi-comment': c.id === 'presentation',
              }"
            ></i>
            {{ c.label }}
          </span>
          <span class="summary-stars">
            <i
              v-for="n in 5"
              :key="n"
              class="pi"
              :class="n <= scores[c.id] ? 'pi-star-fill' : 'pi-star'"
            ></i>
            <strong>{{ scores[c.id] }}</strong>
          </span>
        </div>
        <div class="summary-row summary-row--total">
          <span><i class="pi pi-chart-bar"></i> เฉลี่ย</span>
          <strong>{{ average.toFixed(1) }} / 5</strong>
        </div>
        <p class="warn">
          <i class="pi pi-exclamation-triangle"></i>
          เมื่อยืนยันแล้วสามารถแก้ไขได้ภายใน 10 นาที
        </p>
      </div>
      <template #footer>
        <button
          type="button"
          class="btn btn--outline"
          @click="showConfirm = false"
        >
          <i class="pi pi-arrow-left"></i>
          ย้อนแก้ไข
        </button>
        <button type="button" class="btn btn--primary" @click="submit">
          <i class="pi pi-check"></i>
          ยืนยันส่งคะแนน
        </button>
      </template>
    </Dialog>

    <!-- Success Dialog -->
    <Dialog
      v-model:visible="showSuccess"
      modal
      :closable="false"
      :style="{ width: '440px' }"
      header="ส่งคะแนนเรียบร้อย"
    >
      <div class="success-body">
        <div class="success-icon">
          <i class="pi pi-check"></i>
        </div>
        <h3>{{ team.name }}</h3>
        <p class="success-score">
          คะแนนเฉลี่ย <strong>{{ average.toFixed(1) }}</strong> / 5
        </p>
        <p class="success-note">
          ระบบบันทึกคะแนนแล้ว · คุณสามารถแก้ไขได้ภายใน 10 นาที
        </p>
      </div>
      <template #footer>
        <button
          type="button"
          class="btn btn--outline"
          @click="closeSuccessAndBack"
        >
          <i class="pi pi-list"></i>
          กลับหน้ารายการ
        </button>
        <button type="button" class="btn btn--primary" @click="goNextTeam">
          ทีมถัดไป
          <i class="pi pi-arrow-right"></i>
        </button>
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.rate-detail {
  max-width: 1280px;
  margin: 0 auto;
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.page-head {
  display: flex;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
}

.back-link:hover {
  color: var(--color-primary);
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
  gap: var(--space-5);
}

/* Team hero */
.team-hero {
  --team-color: var(--color-primary);
  padding: var(--space-6);
  border-radius: var(--radius-xl);
  background: linear-gradient(
    135deg,
    var(--team-color) 0%,
    color-mix(in srgb, var(--team-color) 70%, black) 100%
  );
  color: var(--color-text-inverse);
  box-shadow: var(--shadow-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  align-self: start;
  position: sticky;
  top: calc(var(--size-topbar) + var(--space-4));
}

.team-hero__badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-3);
  background: color-mix(in srgb, var(--color-text-inverse) 18%, transparent);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  letter-spacing: var(--tracking-wider);
  text-transform: uppercase;
  align-self: flex-start;
}

.team-hero h1 {
  font-size: var(--text-h1);
  font-weight: var(--weight-bold);
  letter-spacing: var(--tracking-tight);
}

.team-hero__topic {
  font-size: var(--text-body-lg);
  line-height: var(--leading-relaxed);
  color: color-mix(in srgb, var(--color-text-inverse) 92%, transparent);
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
}

.team-hero__topic i {
  font-size: 20px;
  margin-top: 3px;
  flex-shrink: 0;
  opacity: 0.8;
}

.member-list {
  margin-top: var(--space-2);
  padding-top: var(--space-3);
  border-top: 1px solid color-mix(in srgb, var(--color-text-inverse) 20%, transparent);
}

.member-list strong {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-body-sm);
  color: color-mix(in srgb, var(--color-text-inverse) 85%, transparent);
  margin-bottom: var(--space-2);
}

.member-list ul {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.member-list li {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-body-sm);
}

.dot-member {
  width: 6px;
  height: 6px;
  border-radius: var(--radius-full);
  background: color-mix(in srgb, var(--color-text-inverse) 70%, transparent);
}

.prev-badge {
  margin-top: var(--space-3);
  padding: var(--space-3);
  background: color-mix(in srgb, var(--color-text-inverse) 15%, transparent);
  border: 1px solid color-mix(in srgb, var(--color-text-inverse) 25%, transparent);
  border-radius: var(--radius-md);
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  font-size: var(--text-body-sm);
}

.prev-badge i {
  font-size: 18px;
  margin-top: 2px;
  flex-shrink: 0;
}

.prev-badge strong {
  color: var(--color-text-inverse);
}

/* Rating panel */
.rate-panel {
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  padding: var(--space-6);
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.rate-panel__head .overline {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wider);
  color: var(--color-warning-dark);
  font-weight: var(--weight-semibold);
}

.rate-panel__head h2 {
  margin-top: var(--space-2);
  font-size: var(--text-h2);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
  letter-spacing: var(--tracking-tight);
}

.criteria {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.criterion {
  padding: var(--space-4);
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-lg);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.criterion strong {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-body-md);
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
}

.criterion strong i {
  color: var(--color-primary);
  font-size: 18px;
}

.criterion p {
  margin-top: var(--space-1);
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.stars {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
}

.star {
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  color: var(--color-gray-300);
  font-size: 24px;
  cursor: pointer;
  border-radius: var(--radius-sm);
  transition:
    color var(--duration-fast),
    transform var(--duration-fast);
}

.star:hover {
  color: var(--color-warning);
  transform: scale(1.1);
}

.star.is-active {
  color: var(--color-warning);
}

.star-value {
  margin-left: var(--space-2);
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
  min-width: 40px;
  font-variant-numeric: tabular-nums;
  font-weight: var(--weight-semibold);
}

.average {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-4);
  background: var(--color-primary-subtle);
  border-radius: var(--radius-lg);
  color: var(--color-primary-dark);
}

.average span {
  font-size: var(--text-body-md);
  font-weight: var(--weight-medium);
}

.average strong {
  font-size: var(--text-display-sm);
  font-weight: var(--weight-bold);
  line-height: 1;
  color: var(--color-primary);
}

.average small {
  font-size: var(--text-body-lg);
  color: var(--color-text-secondary);
}

.comment {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.comment label {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-body-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text-primary);
}

.comment label i {
  color: var(--color-text-secondary);
}

:deep(.p-textarea) {
  width: 100%;
  font-family: inherit;
}

.rate-panel__foot {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border-light);
}

/* Dialog body */
.confirm-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  font-size: var(--text-body-sm);
}

.summary-row > span:first-child {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-primary);
}

.summary-row > span:first-child i {
  color: var(--color-primary);
}

.summary-stars {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  color: var(--color-warning);
}

.summary-stars strong {
  margin-left: var(--space-2);
  color: var(--color-text-primary);
  font-weight: var(--weight-semibold);
}

.summary-row--total {
  background: var(--color-primary-subtle);
  color: var(--color-primary-dark);
  font-weight: var(--weight-bold);
  margin-top: var(--space-2);
}

.summary-row--total strong {
  color: var(--color-primary);
  font-size: var(--text-body-lg);
}

.warn {
  margin-top: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: var(--color-warning-subtle);
  color: var(--color-warning-dark);
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

/* Success Dialog */
.success-body {
  text-align: center;
  padding: var(--space-4) 0;
}

.success-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto var(--space-3);
  border-radius: var(--radius-full);
  background: var(--color-success-subtle);
  color: var(--color-success-dark);
  display: flex;
  align-items: center;
  justify-content: center;
}

.success-icon i {
  font-size: 40px;
  font-weight: bold;
}

.success-body h3 {
  font-size: var(--text-h3);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
}

.success-score {
  margin-top: var(--space-2);
  font-size: var(--text-body-md);
  color: var(--color-text-secondary);
}

.success-score strong {
  color: var(--color-primary);
  font-size: var(--text-h2);
  font-weight: var(--weight-bold);
}

.success-note {
  margin-top: var(--space-2);
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  height: var(--size-btn-md);
  padding: 0 var(--space-4);
  border-radius: var(--radius-md);
  font-family: inherit;
  font-size: var(--text-body-sm);
  font-weight: var(--weight-semibold);
  cursor: pointer;
  border: 1px solid transparent;
  transition:
    background var(--duration-fast),
    color var(--duration-fast),
    border-color var(--duration-fast);
}

.btn--primary {
  background: var(--color-primary);
  color: var(--color-text-inverse);
  border-color: var(--color-primary);
}

.btn--primary:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.btn--primary:disabled {
  background: var(--color-gray-300);
  color: var(--color-text-tertiary);
  border-color: var(--color-gray-300);
  cursor: not-allowed;
}

.btn--outline {
  background: transparent;
  color: var(--color-text-primary);
  border-color: var(--color-border-medium);
}

.btn--outline:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

@media (max-width: 960px) {
  .layout {
    grid-template-columns: 1fr;
  }
  .team-hero {
    position: static;
  }
  .criterion {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
