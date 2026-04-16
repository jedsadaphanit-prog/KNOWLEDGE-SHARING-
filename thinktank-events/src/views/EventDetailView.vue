<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useEventsStore } from '@/stores/events'
import LoadingSkeleton from '@/components/LoadingSkeleton.vue'
import EmptyState from '@/components/EmptyState.vue'
import { ROLE_LABELS } from '@/types'

const props = defineProps<{ id: string }>()

const router = useRouter()
const auth = useAuthStore()
const eventsStore = useEventsStore()

const { currentUser, currentRole } = storeToRefs(auth)
const { isLoading } = storeToRefs(eventsStore)

const event = computed(() => eventsStore.getEventById(props.id))
const isRegistered = computed(() =>
  currentUser.value
    ? eventsStore.isUserRegistered(props.id, currentUser.value.id)
    : false,
)

const capacityPct = computed(() => {
  if (!event.value) return 0
  return Math.min(
    100,
    Math.round((event.value.registeredCount / event.value.capacity) * 100),
  )
})

const seatsLeft = computed(() => {
  if (!event.value) return 0
  return Math.max(0, event.value.capacity - event.value.registeredCount)
})

const deadlineDate = computed(() => {
  if (!event.value) return ''
  return new Date(event.value.registrationDeadline).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
})

function goRegister() {
  router.push({ name: 'register', params: { id: props.id } })
}

function goAdmin() {
  router.push({ name: 'admin-participants', params: { id: props.id } })
}

function goJudge() {
  router.push({ name: 'judge-rate', params: { id: props.id } })
}
</script>

<template>
  <div class="page">
    <div v-if="isLoading" class="page__inner">
      <LoadingSkeleton variant="card" :count="1" />
    </div>

    <EmptyState
      v-else-if="!event"
      icon="pi-search"
      title="ไม่พบอีเวนต์"
      description="อาจถูกลบหรือลิงก์ไม่ถูกต้อง · กลับไปหน้ารวมอีเวนต์"
    />

    <div v-else class="page__inner">
      <!-- Breadcrumb -->
      <nav class="crumbs">
        <RouterLink :to="{ name: 'home' }">
          <i class="pi pi-home"></i>
          หน้าหลัก
        </RouterLink>
        <i class="pi pi-angle-right sep"></i>
        <span class="crumbs__current">{{ event.title }}</span>
      </nav>

      <!-- Hero -->
      <header class="hero">
        <div class="hero__main">
          <span class="hero__overline">{{ event.subtitle }}</span>
          <h1>{{ event.title }}</h1>
          <div class="hero__meta">
            <span><i class="pi pi-calendar"></i> {{ event.dateLabel }}</span>
            <span><i class="pi pi-map-marker"></i> {{ event.location }}</span>
            <span class="status-pill" :data-status="event.status">
              <i class="pi pi-circle-fill"></i>
              {{ event.status === 'REGISTRATION_OPEN' ? 'เปิดรับลงทะเบียน' : event.status }}
            </span>
          </div>
        </div>
        <div class="hero__icon">
          <i class="pi" :class="event.heroIcon"></i>
        </div>
      </header>

      <!-- Two-column body -->
      <div class="grid">
        <!-- LEFT · Main content -->
        <main class="main">
          <article class="panel">
            <header class="panel__head">
              <i class="pi pi-clock"></i>
              <div>
                <h3>กำหนดการ</h3>
                <p>ลำดับกิจกรรมภายในงาน</p>
              </div>
            </header>
            <ol class="agenda">
              <li v-for="item in event.agenda" :key="item.time">
                <span class="agenda__time">{{ item.time }}</span>
                <span class="agenda__title">{{ item.title }}</span>
              </li>
            </ol>
          </article>

          <article v-if="isRegistered" class="alert alert--success">
            <i class="pi pi-check-circle"></i>
            <div>
              <strong>คุณลงทะเบียนแล้ว</strong>
              <p>สามารถดู QR ticket ได้จากปุ่มขวาล่าง</p>
            </div>
          </article>
        </main>

        <!-- RIGHT · Sidebar (capacity + CTA) -->
        <aside class="sidebar">
          <article class="panel">
            <header class="panel__head">
              <i class="pi pi-users"></i>
              <div>
                <h3>จำนวนผู้ลงทะเบียน</h3>
                <p>ปิดรับ: {{ deadlineDate }}</p>
              </div>
            </header>
            <div class="capacity">
              <div class="capacity__bar">
                <div
                  class="capacity__fill"
                  :style="{ width: `${capacityPct}%` }"
                ></div>
              </div>
              <div class="capacity__row">
                <span>
                  <strong>{{ event.registeredCount }}</strong>
                  / {{ event.capacity }} คน
                </span>
                <em>{{ capacityPct }}%</em>
              </div>
              <div class="capacity__seats">
                <i class="pi pi-ticket"></i>
                เหลืออีก <strong>{{ seatsLeft }}</strong> ที่นั่ง
              </div>
            </div>
          </article>

          <article class="panel cta-panel">
            <div class="cta-panel__role">
              <i class="pi pi-user"></i>
              <span>ดำเนินการในบทบาท</span>
              <strong>{{ ROLE_LABELS[currentRole] }}</strong>
            </div>

            <button
              v-if="currentRole === 'EMPLOYEE' && !isRegistered"
              type="button"
              class="btn btn--primary btn--lg"
              :disabled="event.status !== 'REGISTRATION_OPEN'"
              @click="goRegister"
            >
              <i class="pi pi-ticket"></i>
              <span v-if="event.status === 'REGISTRATION_OPEN'">ลงทะเบียนเลย</span>
              <span v-else>ปิดรับแล้ว</span>
            </button>

            <RouterLink
              v-else-if="currentRole === 'EMPLOYEE' && isRegistered"
              :to="{ name: 'register-success', params: { id: event.id } }"
              class="btn btn--primary btn--lg"
            >
              <i class="pi pi-qrcode"></i>
              ดู QR Ticket
            </RouterLink>

            <button
              v-else-if="currentRole === 'HR'"
              type="button"
              class="btn btn--primary btn--lg"
              @click="goAdmin"
            >
              <i class="pi pi-users"></i>
              ดูผู้เข้าร่วม
            </button>

            <button
              v-else
              type="button"
              class="btn btn--primary btn--lg"
              @click="goJudge"
            >
              <i class="pi pi-star"></i>
              ให้คะแนนทีม
            </button>

            <RouterLink :to="{ name: 'home' }" class="btn btn--ghost">
              <i class="pi pi-arrow-left"></i>
              กลับหน้าหลัก
            </RouterLink>
          </article>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page {
  width: 100%;
  background: var(--color-bg-tertiary);
  min-height: 100%;
}

.page__inner {
  max-width: var(--size-container-xl, 1280px);
  margin: 0 auto;
  padding: var(--space-8) var(--space-6) var(--space-12);
  display: flex;
  flex-direction: column;
  gap: var(--space-10);
}

/* Crumbs */
.crumbs {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
  flex-wrap: wrap;
}

.crumbs a {
  color: var(--color-text-secondary);
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
}

.crumbs a:hover {
  color: var(--color-primary);
}

.crumbs .sep {
  color: var(--color-border-medium);
  font-size: 12px;
}

.crumbs__current {
  color: var(--color-text-primary);
  font-weight: var(--weight-semibold);
}

/* Hero */
.hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: var(--space-5);
  align-items: center;
  padding: var(--space-8);
  border-radius: var(--radius-2xl);
  background: linear-gradient(
    135deg,
    var(--color-primary) 0%,
    var(--color-primary-dark) 100%
  );
  color: var(--color-text-inverse);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}

.hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at 90% 10%,
    color-mix(in srgb, var(--color-text-inverse) 12%, transparent),
    transparent 55%
  );
  pointer-events: none;
}

.hero__main {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.hero__overline {
  font-size: var(--text-xs);
  letter-spacing: var(--tracking-wider);
  text-transform: uppercase;
  font-weight: var(--weight-semibold);
  color: color-mix(in srgb, var(--color-text-inverse) 85%, transparent);
}

.hero h1 {
  font-size: var(--text-display-sm);
  font-weight: var(--weight-bold);
  line-height: var(--leading-tight);
  letter-spacing: var(--tracking-tight);
}

.hero__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3) var(--space-4);
  margin-top: var(--space-3);
  font-size: var(--text-body-sm);
  color: color-mix(in srgb, var(--color-text-inverse) 90%, transparent);
}

.hero__meta i {
  margin-right: var(--space-1);
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 2px var(--space-3);
  background: color-mix(in srgb, var(--color-text-inverse) 18%, transparent);
  border: 1px solid color-mix(in srgb, var(--color-text-inverse) 30%, transparent);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wider);
}

.status-pill i {
  font-size: 8px;
  color: var(--color-success);
  margin: 0;
}

.status-pill[data-status='CLOSED'] i {
  color: var(--color-warning);
}

.hero__icon {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: var(--radius-xl);
  background: color-mix(in srgb, var(--color-text-inverse) 15%, transparent);
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero__icon i {
  font-size: 64px;
  color: color-mix(in srgb, var(--color-text-inverse) 95%, transparent);
}

/* Grid */
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 360px);
  gap: var(--space-5);
  align-items: start;
}

.main {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  position: sticky;
  top: calc(var(--size-topbar) + var(--space-4));
}

/* Panel */
.panel {
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  box-shadow: var(--shadow-sm);
}

.panel__head {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border-light);
}

.panel__head > i {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  background: var(--color-primary-subtle);
  color: var(--color-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.panel__head h3 {
  font-size: var(--text-h4);
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
}

.panel__head p {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  margin-top: 2px;
}

/* Capacity */
.capacity {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.capacity__bar {
  width: 100%;
  height: 10px;
  background: var(--color-gray-200);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.capacity__fill {
  height: 100%;
  background: var(--color-primary);
  transition: width var(--duration-slow) var(--ease-out);
}

.capacity__row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
}

.capacity__row strong {
  color: var(--color-text-primary);
  font-weight: var(--weight-bold);
  font-size: var(--text-body-md);
}

.capacity__row em {
  color: var(--color-primary);
  font-style: normal;
  font-weight: var(--weight-bold);
}

.capacity__seats {
  margin-top: var(--space-1);
  padding: var(--space-2) var(--space-3);
  background: var(--color-primary-subtle);
  border-radius: var(--radius-md);
  font-size: var(--text-body-sm);
  color: var(--color-primary-dark);
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.capacity__seats strong {
  font-weight: var(--weight-bold);
}

/* Agenda */
.agenda {
  display: flex;
  flex-direction: column;
  list-style: none;
  padding: 0;
  margin: 0;
}

.agenda li {
  display: grid;
  grid-template-columns: 80px 1fr;
  gap: var(--space-4);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border-light);
}

.agenda li:last-child {
  border-bottom: none;
}

.agenda__time {
  font-weight: var(--weight-bold);
  color: var(--color-primary);
  font-variant-numeric: tabular-nums;
  font-size: var(--text-body-md);
}

.agenda__title {
  color: var(--color-text-primary);
  font-size: var(--text-body-md);
}

/* Alert */
.alert {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  border: 1px solid transparent;
}

.alert--success {
  background: var(--color-success-subtle);
  color: var(--color-success-dark);
  border-color: var(--color-success);
}

.alert i {
  font-size: 22px;
  flex-shrink: 0;
  margin-top: 2px;
}

.alert strong {
  display: block;
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
}

.alert p {
  font-size: var(--text-body-sm);
  margin-top: 2px;
}

/* CTA panel */
.cta-panel {
  gap: var(--space-3);
}

.cta-panel__role {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
}

.cta-panel__role i {
  color: var(--color-primary);
}

.cta-panel__role strong {
  margin-left: auto;
  color: var(--color-text-primary);
  font-weight: var(--weight-semibold);
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  height: var(--size-btn-md);
  padding: 0 var(--space-5);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-family: inherit;
  font-size: var(--text-body-sm);
  font-weight: var(--weight-semibold);
  cursor: pointer;
  transition:
    background var(--duration-fast),
    color var(--duration-fast),
    border-color var(--duration-fast);
}

.btn--lg {
  height: var(--size-btn-lg);
  font-size: var(--text-body-md);
}

.btn--primary {
  background: var(--color-primary);
  color: var(--color-text-inverse);
  border-color: var(--color-primary);
}

.btn--primary:hover:not(:disabled) {
  background: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.btn--primary:disabled {
  background: var(--color-gray-300);
  border-color: var(--color-gray-300);
  color: var(--color-text-tertiary);
  cursor: not-allowed;
}

.btn--ghost {
  background: transparent;
  color: var(--color-text-secondary);
}

.btn--ghost:hover {
  color: var(--color-primary);
}

/* Responsive */
@media (max-width: 960px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: static;
  }

  .hero {
    grid-template-columns: 1fr;
    text-align: left;
  }

  .hero__icon {
    width: 72px;
    height: 72px;
    order: -1;
  }

  .hero__icon i {
    font-size: 36px;
  }
}

@media (max-width: 640px) {
  .page__inner {
    padding: var(--space-4) var(--space-3) var(--space-8);
    gap: var(--space-6);
  }

  .hero {
    padding: var(--space-5);
  }

  .hero h1 {
    font-size: var(--text-h2);
  }

  .panel {
    padding: var(--space-4);
  }

  .agenda li {
    grid-template-columns: 60px 1fr;
    gap: var(--space-3);
  }
}
</style>
