<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useEventsStore } from '@/stores/events'
import EmptyState from '@/components/EmptyState.vue'
import LoadingSkeleton from '@/components/LoadingSkeleton.vue'

const props = defineProps<{ id: string }>()

const auth = useAuthStore()
const eventsStore = useEventsStore()

const { currentUser, isLoading: isAuthLoading } = storeToRefs(auth)
const { isLoading: isEventsLoading } = storeToRefs(eventsStore)

const event = computed(() => eventsStore.getEventById(props.id))
const isLoading = computed(
  () => isAuthLoading.value || isEventsLoading.value,
)

const ticketId = computed(() => {
  if (!currentUser.value || !event.value) return '—'
  const suffix = currentUser.value.id.split('-').pop()?.toUpperCase() ?? '000'
  const evCode = event.value.id.split('-').pop()?.toUpperCase() ?? 'EV'
  return `TT-${evCode}-${suffix}`
})

const isRegistered = computed(() =>
  currentUser.value && event.value
    ? eventsStore.isUserRegistered(event.value.id, currentUser.value.id)
    : false,
)

function printTicket() {
  window.print()
}
</script>

<template>
  <div class="page">
    <div v-if="isLoading" class="page__inner">
      <LoadingSkeleton variant="card" :count="1" />
    </div>

    <EmptyState
      v-else-if="!event || !currentUser"
      icon="pi-search"
      title="ไม่พบข้อมูล"
      description="ลิงก์อาจหมดอายุหรือถูกลบ"
    />

    <div v-else class="page__inner">
      <!-- Hero banner -->
      <header class="hero">
        <div class="hero__content">
          <div class="confetti" aria-hidden="true">
            <i class="pi pi-star-fill"></i>
            <i class="pi pi-heart-fill"></i>
            <i class="pi pi-bolt"></i>
            <i class="pi pi-sparkles"></i>
          </div>
          <div class="hero__icon">
            <i class="pi pi-check"></i>
          </div>
          <div>
            <h1>ลงทะเบียนสำเร็จ!</h1>
            <p>
              บันทึกตั๋วเรียบร้อย · แสดง QR ให้ HR ที่จุด check-in ในวันงาน
            </p>
          </div>
        </div>
      </header>

      <div v-if="!isRegistered" class="alert alert--warn">
        <i class="pi pi-info-circle"></i>
        <div>
          <strong>ยังไม่พบบันทึกการลงทะเบียนของคุณสำหรับงานนี้</strong>
          <p>
            หากเพิ่งสลับบัญชี · ลองกลับไปลงทะเบียนใหม่อีกครั้ง
          </p>
        </div>
      </div>

      <!-- Two-column body -->
      <div class="grid">
        <!-- LEFT · Ticket -->
        <section class="ticket">
          <div class="ticket__head">
            <div>
              <span class="overline">Ticket ID</span>
              <h2>{{ ticketId }}</h2>
            </div>
            <div class="ticket__icon">
              <i class="pi" :class="event.heroIcon"></i>
            </div>
          </div>

          <div class="ticket__perforation" aria-hidden="true"></div>

          <div class="ticket__body">
            <div class="qr">
              <div class="qr__grid">
                <span v-for="n in 49" :key="n" :data-cell="n"></span>
              </div>
              <div class="qr__logo">
                <i class="pi pi-qrcode"></i>
              </div>
            </div>

            <div class="info">
              <div class="info__row">
                <span class="info__label">ชื่อ</span>
                <span class="info__value">
                  {{ currentUser.nickname }} · {{ currentUser.name }}
                </span>
              </div>
              <div class="info__row">
                <span class="info__label">อีเวนต์</span>
                <span class="info__value">{{ event.title }}</span>
              </div>
              <div class="info__row">
                <span class="info__label">วันที่</span>
                <span class="info__value">{{ event.dateLabel }}</span>
              </div>
              <div class="info__row">
                <span class="info__label">สถานที่</span>
                <span class="info__value">{{ event.location }}</span>
              </div>
            </div>

            <div class="ticket__actions">
              <button type="button" class="btn btn--outline" @click="printTicket">
                <i class="pi pi-print"></i>
                พิมพ์ตั๋ว
              </button>
              <RouterLink
                :to="{ name: 'event-detail', params: { id: event.id } }"
                class="btn btn--primary"
              >
                <i class="pi pi-info-circle"></i>
                ดูรายละเอียดงาน
              </RouterLink>
            </div>
          </div>
        </section>

        <!-- RIGHT · Next steps -->
        <aside class="next">
          <header class="next__head">
            <h3>
              <i class="pi pi-list-check"></i>
              ขั้นต่อไป
            </h3>
            <p>เตรียมพร้อมก่อนถึงวันงาน</p>
          </header>

          <ol class="steps">
            <li class="step">
              <span class="step__num">1</span>
              <div class="step__icon">
                <i class="pi pi-envelope"></i>
              </div>
              <div class="step__body">
                <strong>รอ Email ยืนยัน</strong>
                <p>เราจะส่ง confirmation email พร้อม QR ไปที่</p>
                <code>{{ currentUser.email }}</code>
              </div>
            </li>
            <li class="step">
              <span class="step__num">2</span>
              <div class="step__icon">
                <i class="pi pi-calendar-plus"></i>
              </div>
              <div class="step__body">
                <strong>เพิ่มลง Calendar</strong>
                <p>{{ event.dateLabel }} · {{ event.location }}</p>
              </div>
            </li>
            <li class="step">
              <span class="step__num">3</span>
              <div class="step__icon">
                <i class="pi pi-bell"></i>
              </div>
              <div class="step__body">
                <strong>แจ้งเตือน 1 วันก่อนงาน</strong>
                <p>แจ้งเตือนอัตโนมัติผ่าน Email + In-app</p>
              </div>
            </li>
            <li class="step">
              <span class="step__num">4</span>
              <div class="step__icon">
                <i class="pi pi-qrcode"></i>
              </div>
              <div class="step__body">
                <strong>เช็คอินด้วย QR หน้างาน</strong>
                <p>เปิดหน้านี้หรือ Email · ให้ HR สแกน QR</p>
              </div>
            </li>
          </ol>

          <div class="next__footer">
            <RouterLink :to="{ name: 'home' }" class="btn btn--ghost">
              <i class="pi pi-arrow-left"></i>
              กลับหน้าหลัก
            </RouterLink>
          </div>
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
  max-width: 1080px;
  margin: 0 auto;
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

/* Hero */
.hero {
  position: relative;
  border-radius: var(--radius-2xl);
  overflow: hidden;
  background: linear-gradient(
    135deg,
    var(--color-success) 0%,
    var(--color-success-dark) 100%
  );
  color: var(--color-text-inverse);
  box-shadow: var(--shadow-lg);
}

.hero__content {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-5);
  padding: var(--space-6) var(--space-8);
}

.confetti {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.confetti i {
  position: absolute;
  opacity: 0.4;
  font-size: 22px;
}

.confetti i:nth-child(1) {
  top: 18%;
  left: 12%;
  transform: rotate(-15deg);
}
.confetti i:nth-child(2) {
  top: 60%;
  left: 30%;
  transform: rotate(20deg);
  font-size: 16px;
}
.confetti i:nth-child(3) {
  top: 25%;
  right: 22%;
  transform: rotate(15deg);
  font-size: 18px;
}
.confetti i:nth-child(4) {
  bottom: 22%;
  right: 8%;
  transform: rotate(-10deg);
  font-size: 26px;
}

.hero__icon {
  width: 72px;
  height: 72px;
  border-radius: var(--radius-full);
  background: var(--color-text-inverse);
  color: var(--color-success-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: var(--shadow-md);
}

.hero__icon i {
  font-size: 36px;
  font-weight: bold;
}

.hero h1 {
  font-size: var(--text-h2);
  font-weight: var(--weight-bold);
  letter-spacing: var(--tracking-tight);
  line-height: var(--leading-tight);
}

.hero p {
  margin-top: var(--space-1);
  font-size: var(--text-body-md);
  color: color-mix(in srgb, var(--color-text-inverse) 90%, transparent);
}

/* Alert */
.alert {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
}

.alert--warn {
  background: var(--color-warning-subtle);
  color: var(--color-warning-dark);
  border: 1px solid var(--color-warning);
}

.alert i {
  font-size: 20px;
  flex-shrink: 0;
}

.alert strong {
  display: block;
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
}

.alert p {
  margin-top: 2px;
  font-size: var(--text-body-sm);
}

/* Grid */
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 360px);
  gap: var(--space-5);
  align-items: start;
}

/* Ticket */
.ticket {
  background: var(--color-bg-primary);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);
  overflow: hidden;
  position: relative;
}

.ticket__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4) var(--space-5);
  background: var(--color-bg-secondary);
}

.overline {
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wider);
  color: var(--color-text-secondary);
  font-weight: var(--weight-semibold);
}

.ticket__head h2 {
  font-size: var(--text-h3);
  font-weight: var(--weight-bold);
  color: var(--color-primary);
  font-family: var(--font-mono, monospace);
  letter-spacing: var(--tracking-wide);
}

.ticket__icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: var(--color-text-inverse);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ticket__icon i {
  font-size: 22px;
}

.ticket__perforation {
  position: relative;
  height: 16px;
  background: var(--color-bg-secondary);
}

.ticket__perforation::before,
.ticket__perforation::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 16px;
  height: 16px;
  background: var(--color-bg-tertiary);
  border-radius: var(--radius-full);
  transform: translateY(-50%);
}

.ticket__perforation::before {
  left: -8px;
}

.ticket__perforation::after {
  right: -8px;
}

.ticket__body {
  padding: var(--space-6);
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: var(--space-6);
  align-items: center;
}

.ticket__actions {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  padding-top: var(--space-4);
  border-top: 1px dashed var(--color-border-light);
}

/* QR mock */
.qr {
  position: relative;
  width: 220px;
  height: 220px;
  background: var(--color-bg-primary);
  border: 2px solid var(--color-text-primary);
  border-radius: var(--radius-md);
  padding: var(--space-2);
  display: flex;
  align-items: center;
  justify-content: center;
}

.qr__grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  grid-template-rows: repeat(7, 1fr);
  gap: 2px;
  width: 100%;
  height: 100%;
}

.qr__grid span {
  background: var(--color-text-primary);
  border-radius: 2px;
}

.qr__grid span:nth-child(2n),
.qr__grid span:nth-child(3n),
.qr__grid span:nth-child(5n) {
  background: transparent;
}

.qr__grid span:nth-child(7n + 1),
.qr__grid span:nth-child(11n) {
  background: var(--color-text-primary);
}

.qr__logo {
  position: absolute;
  width: 48px;
  height: 48px;
  border-radius: var(--radius-sm);
  background: var(--color-primary);
  color: var(--color-text-inverse);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid var(--color-bg-primary);
}

.qr__logo i {
  font-size: 22px;
}

/* Ticket info */
.info {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.info__row {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
  font-size: var(--text-body-sm);
  padding-bottom: var(--space-2);
  border-bottom: 1px dashed var(--color-border-light);
}

.info__row:last-child {
  border-bottom: none;
}

.info__label {
  color: var(--color-text-secondary);
  flex-shrink: 0;
}

.info__value {
  color: var(--color-text-primary);
  font-weight: var(--weight-medium);
  text-align: right;
}

/* Next steps panel */
.next {
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.next__head h3 {
  font-size: var(--text-h4);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.next__head h3 i {
  color: var(--color-primary);
}

.next__head p {
  margin-top: var(--space-1);
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
}

.steps {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.step {
  display: grid;
  grid-template-columns: 28px 40px 1fr;
  gap: var(--space-3);
  padding: var(--space-3);
  background: var(--color-bg-secondary);
  border-radius: var(--radius-md);
  align-items: flex-start;
}

.step__num {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-full);
  background: var(--color-primary);
  color: var(--color-text-inverse);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--weight-bold);
  font-size: var(--text-body-sm);
}

.step__icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  background: var(--color-primary-subtle);
  color: var(--color-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.step__body strong {
  display: block;
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
  font-size: var(--text-body-sm);
}

.step__body p {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  margin-top: 2px;
  line-height: var(--leading-relaxed);
}

.step__body code {
  display: inline-block;
  margin-top: var(--space-1);
  padding: 2px var(--space-2);
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  font-family: var(--font-mono, monospace);
  color: var(--color-text-primary);
}

.next__footer {
  margin-top: auto;
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border-light);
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
  border: 1px solid transparent;
  cursor: pointer;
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

.btn--primary:hover {
  background: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.btn--outline {
  background: var(--color-bg-primary);
  color: var(--color-text-primary);
  border-color: var(--color-border-medium);
}

.btn--outline:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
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
}

@media (max-width: 640px) {
  .page__inner {
    padding: var(--space-4) var(--space-3);
    gap: var(--space-4);
  }

  .hero__content {
    flex-direction: column;
    text-align: center;
    padding: var(--space-5);
  }

  .hero h1 {
    font-size: var(--text-h3);
  }

  .ticket__body {
    grid-template-columns: 1fr;
    gap: var(--space-4);
    padding: var(--space-4);
    justify-items: center;
  }

  .ticket__actions {
    justify-content: stretch;
    flex-direction: column;
  }

  .ticket__actions .btn {
    width: 100%;
  }
}

/* Print */
@media print {
  .page {
    background: white;
  }

  .next,
  .alert,
  .ticket__actions {
    display: none;
  }

  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
