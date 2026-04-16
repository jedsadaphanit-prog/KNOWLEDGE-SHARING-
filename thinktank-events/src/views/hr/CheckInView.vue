<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useEventsStore } from '@/stores/events'
import { useToast } from 'primevue/usetoast'
import EmptyState from '@/components/EmptyState.vue'

const props = defineProps<{ id: string }>()

const toast = useToast()
const auth = useAuthStore()
const eventsStore = useEventsStore()

const { users } = storeToRefs(auth)

const event = computed(() => eventsStore.getEventById(props.id))
const registrations = computed(() =>
  eventsStore.getRegistrationsByEvent(props.id),
)

const checkedInList = computed(() =>
  registrations.value
    .filter((r) => r.status === 'CHECKED_IN')
    .sort((a, b) => (b.checkedInAt ?? '').localeCompare(a.checkedInAt ?? '')),
)

const pendingList = computed(() =>
  registrations.value.filter((r) => r.status === 'CONFIRMED'),
)

const scanning = ref(false)
const lastScannedUserId = ref<string | null>(null)

const stats = computed(() => ({
  checkedIn: checkedInList.value.length,
  total: registrations.value.length,
  percent: registrations.value.length
    ? Math.round(
        (checkedInList.value.length / registrations.value.length) * 100,
      )
    : 0,
}))

function getUser(userId: string) {
  return users.value.find((u) => u.id === userId)
}

function mockScan() {
  if (pendingList.value.length === 0) {
    toast.add({
      severity: 'info',
      summary: 'เช็คอินครบแล้ว',
      detail: 'ทุกคนที่ลงทะเบียนได้เข้างานแล้ว',
      life: 2500,
    })
    return
  }

  scanning.value = true
  setTimeout(() => {
    const next = pendingList.value[0]
    if (!next) {
      scanning.value = false
      return
    }
    const success = eventsStore.checkIn(props.id, next.userId)
    scanning.value = false
    if (success) {
      lastScannedUserId.value = next.userId
      const user = getUser(next.userId)
      toast.add({
        severity: 'success',
        summary: 'Check-in สำเร็จ',
        detail: `ยินดีต้อนรับ ${user?.nickname ?? next.nickname}`,
        life: 2500,
      })
    }
  }, 800)
}

function formatTime(iso?: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}
</script>

<template>
  <div class="checkin">
    <header class="page-head">
      <div>
        <RouterLink
          :to="{ name: 'admin-participants', params: { id: props.id } }"
          class="back-link"
        >
          <i class="pi pi-arrow-left"></i>
          ผู้เข้าร่วม
        </RouterLink>
        <h1>
          <i class="pi pi-qrcode"></i>
          Check-in Station
        </h1>
        <p class="sub">{{ event?.title }} · {{ event?.dateLabel }}</p>
      </div>
      <div class="progress">
        <div class="progress__ring" :style="{ '--pct': `${stats.percent}%` }">
          <span>{{ stats.percent }}%</span>
        </div>
        <div>
          <strong>{{ stats.checkedIn }} / {{ stats.total }}</strong>
          <small>เช็คอินแล้ว</small>
        </div>
      </div>
    </header>

    <div class="grid">
      <!-- Scanner -->
      <section class="scanner">
        <div class="scanner__viewport" :data-scanning="scanning">
          <div class="viewport__corners" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
          <div v-if="!scanning" class="viewport__idle">
            <i class="pi pi-camera"></i>
            <strong>Mock Camera · กดปุ่มด้านล่างเพื่อจำลอง scan</strong>
            <p>Session demo ไม่ใช้ camera จริง</p>
          </div>
          <div v-else class="viewport__scanning">
            <i class="pi pi-spin pi-spinner"></i>
            <strong>กำลังประมวลผล QR...</strong>
          </div>
        </div>

        <button
          type="button"
          class="btn btn--primary scanner__trigger"
          :disabled="scanning"
          @click="mockScan"
        >
          <i class="pi pi-qrcode"></i>
          <span v-if="scanning">กำลัง scan...</span>
          <span v-else>จำลอง scan ผู้ใช้ถัดไป</span>
        </button>

        <div v-if="lastScannedUserId" class="last-scan">
          <i class="pi pi-check-circle"></i>
          <div>
            <small>Check-in ล่าสุด</small>
            <strong>
              {{ getUser(lastScannedUserId)?.name }} ·
              {{ getUser(lastScannedUserId)?.nickname }}
            </strong>
          </div>
        </div>
      </section>

      <!-- Logs -->
      <section class="logs">
        <header class="logs__head">
          <h2>
            <i class="pi pi-history"></i>
            รายการ check-in
          </h2>
          <span class="badge">{{ checkedInList.length }}</span>
        </header>

        <EmptyState
          v-if="checkedInList.length === 0"
          icon="pi-inbox"
          title="ยังไม่มี check-in"
          description="กดปุ่ม scan ทางซ้ายเพื่อเริ่มรับคน"
        />
        <ul v-else class="log-list">
          <li
            v-for="reg in checkedInList"
            :key="reg.id"
            :class="{ 'is-latest': reg.userId === lastScannedUserId }"
          >
            <span class="avatar">
              {{ getUser(reg.userId)?.avatarInitials ?? '?' }}
            </span>
            <div class="log-info">
              <strong>{{ getUser(reg.userId)?.name }}</strong>
              <small>
                {{ getUser(reg.userId)?.department }} ·
                {{ reg.nickname }}
              </small>
            </div>
            <span class="log-time">
              <i class="pi pi-clock"></i>
              {{ formatTime(reg.checkedInAt) }}
            </span>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.checkin {
  max-width: 1280px;
  margin: 0 auto;
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.page-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-2);
}

.back-link:hover {
  color: var(--color-primary);
}

.page-head h1 {
  font-size: var(--text-h2);
  font-weight: var(--weight-bold);
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.page-head h1 i {
  color: var(--color-primary);
}

.sub {
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
  margin-top: var(--space-1);
}

/* Progress ring */
.progress {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-lg);
}

.progress__ring {
  --pct: 0%;
  width: 56px;
  height: 56px;
  border-radius: var(--radius-full);
  background: conic-gradient(
    var(--color-primary) var(--pct),
    var(--color-gray-200) var(--pct)
  );
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.progress__ring::before {
  content: '';
  position: absolute;
  inset: 4px;
  border-radius: var(--radius-full);
  background: var(--color-bg-primary);
}

.progress__ring span {
  position: relative;
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
  color: var(--color-primary);
}

.progress strong {
  display: block;
  font-size: var(--text-body-md);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
}

.progress small {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

/* Grid */
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--space-5);
}

/* Scanner */
.scanner {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
}

.scanner__viewport {
  position: relative;
  aspect-ratio: 1;
  background: var(--color-gray-900);
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-inverse);
  overflow: hidden;
}

.viewport__corners {
  position: absolute;
  inset: var(--space-4);
  pointer-events: none;
}

.viewport__corners span {
  position: absolute;
  width: 32px;
  height: 32px;
  border: 3px solid var(--color-primary);
}

.viewport__corners span:nth-child(1) {
  top: 0;
  left: 0;
  border-right: none;
  border-bottom: none;
}
.viewport__corners span:nth-child(2) {
  top: 0;
  right: 0;
  border-left: none;
  border-bottom: none;
}
.viewport__corners span:nth-child(3) {
  bottom: 0;
  left: 0;
  border-right: none;
  border-top: none;
}
.viewport__corners span:nth-child(4) {
  bottom: 0;
  right: 0;
  border-left: none;
  border-top: none;
}

.scanner__viewport[data-scanning='true']::before {
  content: '';
  position: absolute;
  left: 10%;
  right: 10%;
  top: 50%;
  height: 3px;
  background: var(--color-primary);
  box-shadow: 0 0 16px var(--color-primary);
  animation: scan 1.2s ease-in-out infinite;
}

@keyframes scan {
  0%,
  100% {
    transform: translateY(-80px);
  }
  50% {
    transform: translateY(80px);
  }
}

.viewport__idle,
.viewport__scanning {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  text-align: center;
  padding: var(--space-4);
}

.viewport__idle i,
.viewport__scanning i {
  font-size: 48px;
  color: var(--color-primary);
}

.viewport__idle strong,
.viewport__scanning strong {
  font-size: var(--text-body-md);
  font-weight: var(--weight-semibold);
}

.viewport__idle p {
  font-size: var(--text-xs);
  color: color-mix(in srgb, var(--color-text-inverse) 70%, transparent);
}

.scanner__trigger {
  width: 100%;
  height: var(--size-btn-lg);
  font-size: var(--text-body-md);
}

.last-scan {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  background: var(--color-success-subtle);
  color: var(--color-success-dark);
  border-radius: var(--radius-md);
}

.last-scan i {
  font-size: 24px;
}

.last-scan small {
  font-size: var(--text-xs);
  opacity: 0.8;
  display: block;
}

.last-scan strong {
  font-weight: var(--weight-semibold);
  display: block;
}

/* Logs */
.logs {
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  max-height: 600px;
}

.logs__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-border-light);
}

.logs__head h2 {
  font-size: var(--text-body-lg);
  font-weight: var(--weight-bold);
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.logs__head h2 i {
  color: var(--color-primary);
}

.badge {
  background: var(--color-primary-subtle);
  color: var(--color-primary-dark);
  padding: 2px var(--space-2);
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--weight-bold);
}

.log-list {
  flex: 1;
  overflow-y: auto;
  list-style: none;
  padding: 0;
  margin: 0;
}

.log-list li {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-5);
  border-bottom: 1px solid var(--color-border-light);
  transition: background var(--duration-fast);
}

.log-list li:last-child {
  border-bottom: none;
}

.log-list li.is-latest {
  background: var(--color-success-subtle);
  animation: highlight 1.2s ease-out;
}

@keyframes highlight {
  0% {
    background: var(--color-success);
  }
  100% {
    background: var(--color-success-subtle);
  }
}

.log-info {
  flex: 1;
  min-width: 0;
}

.log-info strong {
  display: block;
  color: var(--color-text-primary);
  font-size: var(--text-body-sm);
}

.log-info small {
  display: block;
  color: var(--color-text-secondary);
  font-size: var(--text-xs);
}

.log-time {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-variant-numeric: tabular-nums;
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
  flex-shrink: 0;
}

.log-time i {
  color: var(--color-primary);
  font-size: 12px;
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
  font-weight: var(--weight-bold);
  font-size: var(--text-body-sm);
  flex-shrink: 0;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  border: none;
  border-radius: var(--radius-md);
  font-family: inherit;
  font-size: var(--text-body-sm);
  font-weight: var(--weight-semibold);
  cursor: pointer;
}

.btn--primary {
  background: var(--color-primary);
  color: var(--color-text-inverse);
}

.btn--primary:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.btn--primary:disabled {
  background: var(--color-gray-300);
  color: var(--color-text-tertiary);
  cursor: not-allowed;
}

@media (max-width: 960px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
