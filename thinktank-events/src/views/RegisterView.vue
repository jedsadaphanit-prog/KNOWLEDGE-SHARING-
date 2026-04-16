<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useEventsStore } from '@/stores/events'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Checkbox from 'primevue/checkbox'
import Select from 'primevue/select'
import { useToast } from 'primevue/usetoast'
import EmptyState from '@/components/EmptyState.vue'
import LoadingSkeleton from '@/components/LoadingSkeleton.vue'
import RoleBadge from '@/components/RoleBadge.vue'
import { ROLE_LABELS } from '@/types'

const props = defineProps<{ id: string }>()

const router = useRouter()
const toast = useToast()
const auth = useAuthStore()
const eventsStore = useEventsStore()

const { currentUser, currentRole, users, isLoading: isAuthLoading } =
  storeToRefs(auth)
const { isLoading: isEventsLoading } = storeToRefs(eventsStore)

const event = computed(() => eventsStore.getEventById(props.id))
const isLoading = computed(
  () => isAuthLoading.value || isEventsLoading.value,
)

const isEmployee = computed(() => currentRole.value === 'EMPLOYEE')

const isAlreadyRegistered = computed(() =>
  currentUser.value
    ? eventsStore.isUserRegistered(props.id, currentUser.value.id)
    : false,
)

const isClosed = computed(
  () => event.value?.status !== 'REGISTRATION_OPEN',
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

const deadlineLabel = computed(() => {
  if (!event.value) return '—'
  return new Date(event.value.registrationDeadline).toLocaleString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
})

// Role switcher options (employees only)
const employeeOptions = computed(() =>
  users.value
    .filter((u) => u.role === 'EMPLOYEE')
    .map((u) => ({
      id: u.id,
      label: `${u.nickname} · ${u.department}`,
    })),
)

const selectedEmployeeId = ref<string>('')

function switchToEmployee() {
  const targetId = selectedEmployeeId.value || employeeOptions.value[0]?.id
  if (targetId) {
    auth.setUser(targetId)
    toast.add({
      severity: 'success',
      summary: 'สลับบัญชีสำเร็จ',
      detail: 'พร้อมลงทะเบียนเข้างานแล้ว',
      life: 2000,
    })
  } else {
    auth.switchRole('EMPLOYEE')
  }
}

// Form state
const nickname = ref(currentUser.value?.nickname ?? '')
const note = ref('')
const pdpa = ref(false)
const submitting = ref(false)

const canSubmit = computed(
  () =>
    isEmployee.value &&
    !isAlreadyRegistered.value &&
    !isClosed.value &&
    nickname.value.trim().length > 0 &&
    pdpa.value &&
    !submitting.value,
)

async function submit() {
  if (!canSubmit.value || !currentUser.value || !event.value) return
  submitting.value = true

  // Simulate API latency
  await new Promise((r) => setTimeout(r, 500))

  eventsStore.addRegistration({
    id: `reg-${Date.now()}`,
    userId: currentUser.value.id,
    eventId: event.value.id,
    nickname: nickname.value.trim(),
    note: note.value.trim() || undefined,
    status: 'CONFIRMED',
    createdAt: new Date().toISOString(),
  })

  toast.add({
    severity: 'success',
    summary: 'ลงทะเบียนสำเร็จ',
    detail: 'รอการยืนยันทาง Email · ดูตั๋วที่หน้าถัดไป',
    life: 3000,
  })

  submitting.value = false
  router.replace({ name: 'register-success', params: { id: event.value.id } })
}
</script>

<template>
  <div class="page">
    <!-- Loading -->
    <div v-if="isLoading" class="page__inner">
      <LoadingSkeleton variant="card" :count="1" />
    </div>

    <!-- Not found -->
    <EmptyState
      v-else-if="!event"
      icon="pi-search"
      title="ไม่พบอีเวนต์"
      description="ลิงก์อาจหมดอายุหรือถูกลบ · กลับไปหน้ารวมอีเวนต์"
    />

    <div v-else class="page__inner">
      <!-- Breadcrumb / Page Head -->
      <header class="page-head">
        <nav class="crumbs">
          <RouterLink :to="{ name: 'home' }">
            <i class="pi pi-home"></i>
            หน้าหลัก
          </RouterLink>
          <i class="pi pi-angle-right sep"></i>
          <RouterLink :to="{ name: 'event-detail', params: { id: event.id } }">
            {{ event.title }}
          </RouterLink>
          <i class="pi pi-angle-right sep"></i>
          <span class="crumbs__current">ลงทะเบียน</span>
        </nav>
        <div class="head-row">
          <div>
            <h1>ลงทะเบียนเข้างาน</h1>
            <p class="head-sub">
              กรอกข้อมูลที่จำเป็น · เราจะส่ง QR ticket ไปยัง email ของคุณ
            </p>
          </div>
          <div v-if="currentUser" class="head-user">
            <RoleBadge :role="currentRole" size="sm" />
            <span class="head-user__name">
              <strong>{{ currentUser.nickname }}</strong>
              <small>{{ currentUser.email }}</small>
            </span>
          </div>
        </div>
      </header>

      <!-- Two-column layout -->
      <div class="grid">
        <!-- LEFT · Event summary -->
        <aside class="event-card">
          <div class="event-card__hero">
            <div class="event-card__icon">
              <i class="pi" :class="event.heroIcon"></i>
            </div>
            <span class="overline">{{ event.subtitle }}</span>
            <h2>{{ event.title }}</h2>
          </div>

          <ul class="event-meta">
            <li>
              <i class="pi pi-calendar"></i>
              <div>
                <small>วัน-เวลา</small>
                <strong>{{ event.dateLabel }}</strong>
              </div>
            </li>
            <li>
              <i class="pi pi-map-marker"></i>
              <div>
                <small>สถานที่</small>
                <strong>{{ event.location }}</strong>
              </div>
            </li>
            <li>
              <i class="pi pi-clock"></i>
              <div>
                <small>ปิดรับลงทะเบียน</small>
                <strong>{{ deadlineLabel }}</strong>
              </div>
            </li>
          </ul>

          <div class="capacity">
            <div class="capacity__head">
              <span>ที่นั่งคงเหลือ</span>
              <strong>
                {{ seatsLeft }}
                <em>/ {{ event.capacity }}</em>
              </strong>
            </div>
            <div class="capacity__bar">
              <div
                class="capacity__fill"
                :style="{ width: `${capacityPct}%` }"
              ></div>
            </div>
          </div>

          <details class="agenda-toggle">
            <summary>
              <i class="pi pi-list"></i>
              ดูกำหนดการ
            </summary>
            <ol class="agenda">
              <li v-for="item in event.agenda" :key="item.time">
                <span class="agenda__time">{{ item.time }}</span>
                <span class="agenda__title">{{ item.title }}</span>
              </li>
            </ol>
          </details>
        </aside>

        <!-- RIGHT · Form / state -->
        <section class="form-card">
          <!-- A) Wrong role -->
          <template v-if="!isEmployee">
            <div class="state state--warn">
              <div class="state__icon">
                <i class="pi pi-id-card"></i>
              </div>
              <div class="state__body">
                <h3>ต้องเป็นบทบาท "พนักงาน" จึงจะลงทะเบียนได้</h3>
                <p>
                  ตอนนี้คุณกำลังใช้งานในบทบาท
                  <strong>{{ ROLE_LABELS[currentRole] }}</strong>
                  ใช้ <em>Role Switcher</em> ด้านล่าง หรือเมนูสลับบัญชีที่มุมขวาบนเพื่อเปลี่ยนเป็นพนักงาน
                </p>

                <div class="switch-form">
                  <label for="emp-select">เลือกบัญชีพนักงาน</label>
                  <div class="switch-form__row">
                    <Select
                      id="emp-select"
                      v-model="selectedEmployeeId"
                      :options="employeeOptions"
                      option-label="label"
                      option-value="id"
                      placeholder="เลือกพนักงานเพื่อทดลอง"
                      class="switch-form__select"
                    />
                    <button
                      type="button"
                      class="btn btn--primary"
                      @click="switchToEmployee"
                    >
                      <i class="pi pi-sync"></i>
                      สลับเป็นพนักงาน
                    </button>
                  </div>
                  <small class="hint">
                    <i class="pi pi-info-circle"></i>
                    Demo · ระบบจริงจะใช้ SSO ของพนักงาน
                  </small>
                </div>
              </div>
            </div>
          </template>

          <!-- B) Already registered -->
          <template v-else-if="isAlreadyRegistered">
            <div class="state state--success">
              <div class="state__icon">
                <i class="pi pi-check-circle"></i>
              </div>
              <div class="state__body">
                <h3>คุณลงทะเบียนเข้างานนี้แล้ว</h3>
                <p>ดู QR ticket หรือกลับไปหน้ารายละเอียดอีเวนต์ได้เลย</p>
                <div class="state__actions">
                  <RouterLink
                    :to="{ name: 'register-success', params: { id: event.id } }"
                    class="btn btn--primary"
                  >
                    <i class="pi pi-qrcode"></i>
                    ดู QR Ticket
                  </RouterLink>
                  <RouterLink
                    :to="{ name: 'event-detail', params: { id: event.id } }"
                    class="btn btn--outline"
                  >
                    <i class="pi pi-arrow-left"></i>
                    กลับหน้าอีเวนต์
                  </RouterLink>
                </div>
              </div>
            </div>
          </template>

          <!-- C) Closed -->
          <template v-else-if="isClosed">
            <div class="state state--muted">
              <div class="state__icon">
                <i class="pi pi-lock"></i>
              </div>
              <div class="state__body">
                <h3>ปิดรับลงทะเบียนแล้ว</h3>
                <p>
                  อีเวนต์นี้อยู่ในสถานะ
                  <strong>{{ event.status }}</strong>
                  · กลับไปดูอีเวนต์อื่นที่เปิดรับอยู่
                </p>
                <RouterLink :to="{ name: 'home' }" class="btn btn--outline">
                  <i class="pi pi-arrow-left"></i>
                  กลับหน้าหลัก
                </RouterLink>
              </div>
            </div>
          </template>

          <!-- D) The form -->
          <form v-else class="form" @submit.prevent="submit">
            <header class="form__head">
              <h3>
                <i class="pi pi-user-edit"></i>
                ข้อมูลผู้ลงทะเบียน
              </h3>
              <small>* ช่องที่บังคับกรอก</small>
            </header>

            <!-- Locked from SSO -->
            <div class="locked-grid">
              <div class="field field--locked">
                <label>
                  <i class="pi pi-lock"></i>
                  ชื่อ-สกุล (จาก SSO)
                </label>
                <div class="field__value">{{ currentUser?.name }}</div>
              </div>

              <div class="field field--locked">
                <label>
                  <i class="pi pi-lock"></i>
                  Email
                </label>
                <div class="field__value">{{ currentUser?.email }}</div>
              </div>

              <div class="field field--locked field--full">
                <label>
                  <i class="pi pi-lock"></i>
                  แผนก
                </label>
                <div class="field__value">{{ currentUser?.department }}</div>
              </div>
            </div>

            <!-- Editable -->
            <div class="field">
              <label for="nickname">ชื่อเล่น (แสดงในงาน) *</label>
              <InputText
                id="nickname"
                v-model="nickname"
                placeholder="ใส่ชื่อเล่นของคุณ"
                required
              />
            </div>

            <div class="field">
              <label for="note">หมายเหตุ (ไม่บังคับ)</label>
              <Textarea
                id="note"
                v-model="note"
                rows="3"
                placeholder="แพ้อาหาร · ข้อจำกัด · หัวข้อที่สนใจ"
                auto-resize
              />
            </div>

            <!-- PDPA -->
            <label class="pdpa">
              <Checkbox v-model="pdpa" binary input-id="pdpa" />
              <span>
                ฉันยินยอมให้ Real Factory จัดเก็บและใช้ข้อมูลส่วนบุคคล
                เพื่อการจัดงานและสรุปผลตามนโยบาย PDPA *
              </span>
            </label>

            <!-- CTA row -->
            <div class="form__actions">
              <RouterLink
                :to="{ name: 'event-detail', params: { id: event.id } }"
                class="btn btn--outline"
              >
                <i class="pi pi-arrow-left"></i>
                ยกเลิก
              </RouterLink>
              <button
                type="submit"
                class="btn btn--primary btn--lg"
                :disabled="!canSubmit"
              >
                <i v-if="submitting" class="pi pi-spin pi-spinner"></i>
                <i v-else class="pi pi-check"></i>
                <span v-if="submitting">กำลังบันทึก...</span>
                <span v-else>ยืนยันการลงทะเบียน</span>
              </button>
            </div>
          </form>
        </section>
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

/* Page head */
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

.head-row {
  margin-top: var(--space-3);
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.head-row h1 {
  font-size: var(--text-h2);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
  letter-spacing: var(--tracking-tight);
}

.head-sub {
  margin-top: var(--space-1);
  color: var(--color-text-secondary);
  font-size: var(--text-body-sm);
}

.head-user {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-full);
}

.head-user__name {
  display: flex;
  flex-direction: column;
  line-height: var(--leading-tight);
}

.head-user__name strong {
  font-size: var(--text-body-sm);
  color: var(--color-text-primary);
  font-weight: var(--weight-semibold);
}

.head-user__name small {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

/* Grid */
.grid {
  display: grid;
  grid-template-columns: minmax(0, 360px) minmax(0, 1fr);
  gap: var(--space-5);
  align-items: start;
}

/* Event card */
.event-card {
  position: sticky;
  top: calc(var(--size-topbar) + var(--space-4));
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
}

.event-card__hero {
  position: relative;
  padding: var(--space-5);
  background: linear-gradient(
    135deg,
    var(--color-primary) 0%,
    var(--color-primary-dark) 100%
  );
  color: var(--color-text-inverse);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.event-card__icon {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--color-text-inverse) 18%, transparent);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  margin-bottom: var(--space-1);
}

.overline {
  font-size: var(--text-xs);
  letter-spacing: var(--tracking-wider);
  text-transform: uppercase;
  font-weight: var(--weight-semibold);
  color: color-mix(in srgb, var(--color-text-inverse) 85%, transparent);
}

.event-card__hero h2 {
  font-size: var(--text-h3);
  font-weight: var(--weight-bold);
  letter-spacing: var(--tracking-tight);
  line-height: var(--leading-snug);
}

.event-meta {
  list-style: none;
  padding: var(--space-4) var(--space-5);
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  border-bottom: 1px solid var(--color-border-light);
}

.event-meta li {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
}

.event-meta i {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  background: var(--color-primary-subtle);
  color: var(--color-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.event-meta small {
  display: block;
  font-size: var(--text-xs);
  color: var(--color-text-tertiary);
}

.event-meta strong {
  display: block;
  font-size: var(--text-body-sm);
  color: var(--color-text-primary);
  font-weight: var(--weight-semibold);
}

.capacity {
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-border-light);
}

.capacity__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: var(--space-2);
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
}

.capacity__head strong {
  color: var(--color-primary);
  font-weight: var(--weight-bold);
  font-size: var(--text-body-md);
}

.capacity__head em {
  color: var(--color-text-tertiary);
  font-style: normal;
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
}

.capacity__bar {
  width: 100%;
  height: 8px;
  background: var(--color-gray-200);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.capacity__fill {
  height: 100%;
  background: var(--color-primary);
  transition: width var(--duration-slow) var(--ease-out);
}

.agenda-toggle {
  padding: var(--space-3) var(--space-5) var(--space-5);
}

.agenda-toggle summary {
  cursor: pointer;
  font-size: var(--text-body-sm);
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  list-style: none;
}

.agenda-toggle summary::-webkit-details-marker {
  display: none;
}

.agenda-toggle summary i {
  color: var(--color-primary);
}

.agenda {
  list-style: none;
  padding: var(--space-3) 0 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.agenda li {
  display: grid;
  grid-template-columns: 56px 1fr;
  gap: var(--space-3);
  padding: var(--space-2) 0;
  border-bottom: 1px dashed var(--color-border-light);
  font-size: var(--text-body-sm);
}

.agenda li:last-child {
  border-bottom: none;
}

.agenda__time {
  font-weight: var(--weight-bold);
  color: var(--color-primary);
  font-variant-numeric: tabular-nums;
}

/* Form card */
.form-card {
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
  padding: var(--space-6);
}

/* State (wrong role / closed / already registered) */
.state {
  display: flex;
  gap: var(--space-4);
  align-items: flex-start;
  padding: var(--space-3);
  border-radius: var(--radius-lg);
}

.state--warn {
  background: var(--color-warning-subtle);
  border: 1px solid var(--color-warning);
}

.state--success {
  background: var(--color-success-subtle);
  border: 1px solid var(--color-success);
}

.state--muted {
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border-light);
}

.state__icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 24px;
}

.state--warn .state__icon {
  background: var(--color-warning);
  color: var(--color-text-inverse);
}

.state--success .state__icon {
  background: var(--color-success);
  color: var(--color-text-inverse);
}

.state--muted .state__icon {
  background: var(--color-gray-300);
  color: var(--color-text-secondary);
}

.state__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.state__body h3 {
  font-size: var(--text-h4);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
}

.state__body p {
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
  line-height: var(--leading-relaxed);
}

.state__body p strong {
  color: var(--color-text-primary);
  font-weight: var(--weight-semibold);
}

.state__actions {
  display: flex;
  gap: var(--space-2);
  margin-top: var(--space-2);
  flex-wrap: wrap;
}

/* Switch form (inside wrong-role state) */
.switch-form {
  margin-top: var(--space-3);
  padding: var(--space-3);
  background: var(--color-bg-primary);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.switch-form label {
  font-size: var(--text-body-sm);
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
}

.switch-form__row {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.switch-form__select {
  flex: 1;
  min-width: 220px;
}

.switch-form__select :deep(.p-select) {
  width: 100%;
}

.hint {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: var(--color-text-tertiary);
}

/* Form */
.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.form__head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border-light);
}

.form__head h3 {
  font-size: var(--text-h4);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.form__head h3 i {
  color: var(--color-primary);
}

.form__head small {
  font-size: var(--text-xs);
  color: var(--color-text-tertiary);
}

.locked-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}

.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.field--full {
  grid-column: 1 / -1;
}

.field label {
  font-size: var(--text-body-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text-primary);
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
}

.field--locked label i {
  color: var(--color-text-tertiary);
  font-size: 12px;
}

.field__value {
  padding: var(--space-3);
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
  font-size: var(--text-body-md);
}

:deep(.p-inputtext),
:deep(.p-textarea) {
  width: 100%;
  font-family: inherit;
}

.pdpa {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background: var(--color-warning-subtle);
  border: 1px solid var(--color-warning);
  border-radius: var(--radius-md);
  cursor: pointer;
}

.pdpa span {
  font-size: var(--text-body-sm);
  color: var(--color-warning-dark);
  line-height: var(--leading-relaxed);
}

.form__actions {
  margin-top: var(--space-2);
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
  padding-top: var(--space-4);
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
  cursor: pointer;
  border: 1px solid transparent;
  transition:
    background var(--duration-fast),
    color var(--duration-fast),
    border-color var(--duration-fast);
}

.btn--lg {
  height: var(--size-btn-lg);
  padding: 0 var(--space-6);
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

.btn--outline {
  background: var(--color-bg-primary);
  color: var(--color-text-primary);
  border-color: var(--color-border-medium);
}

.btn--outline:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

/* Responsive */
@media (max-width: 960px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .event-card {
    position: static;
  }
}

@media (max-width: 640px) {
  .page__inner {
    padding: var(--space-4) var(--space-3);
    gap: var(--space-4);
  }

  .head-row h1 {
    font-size: var(--text-h3);
  }

  .form-card {
    padding: var(--space-4);
  }

  .locked-grid {
    grid-template-columns: 1fr;
  }

  .form__actions {
    flex-direction: column-reverse;
  }

  .form__actions .btn {
    width: 100%;
  }
}
</style>
