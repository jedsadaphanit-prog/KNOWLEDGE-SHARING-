<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useEventsStore } from '@/stores/events'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Tag from 'primevue/tag'
import { useToast } from 'primevue/usetoast'
import LoadingSkeleton from '@/components/LoadingSkeleton.vue'
import EmptyState from '@/components/EmptyState.vue'

const props = defineProps<{ id: string }>()

const router = useRouter()
const toast = useToast()
const auth = useAuthStore()
const eventsStore = useEventsStore()

const { users } = storeToRefs(auth)
const { isLoading } = storeToRefs(eventsStore)

const event = computed(() => eventsStore.getEventById(props.id))

const searchQuery = ref('')
const statusFilter = ref<string | null>(null)
const departmentFilter = ref<string | null>(null)

const statusOptions = [
  { label: 'ทั้งหมด', value: null },
  { label: 'ยืนยันแล้ว', value: 'CONFIRMED' },
  { label: 'เช็คอินแล้ว', value: 'CHECKED_IN' },
  { label: 'ยกเลิก', value: 'CANCELLED' },
]

const rows = computed(() => {
  const regs = eventsStore.getRegistrationsByEvent(props.id)
  return regs.map((r) => {
    const user = users.value.find((u) => u.id === r.userId)
    return {
      id: r.id,
      userId: r.userId,
      name: user?.name ?? '—',
      nickname: r.nickname,
      email: user?.email ?? '—',
      department: user?.department ?? '—',
      avatarInitials: user?.avatarInitials ?? '?',
      status: r.status,
      note: r.note ?? '',
      checkedInAt: r.checkedInAt ?? null,
      createdAt: r.createdAt,
    }
  })
})

const departmentOptions = computed(() => {
  const set = new Set(rows.value.map((r) => r.department))
  return [
    { label: 'ทุกแผนก', value: null },
    ...Array.from(set).map((d) => ({ label: d, value: d })),
  ]
})

const filteredRows = computed(() => {
  return rows.value.filter((r) => {
    const q = searchQuery.value.trim().toLowerCase()
    const matchesQuery =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.nickname.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q)
    const matchesStatus = !statusFilter.value || r.status === statusFilter.value
    const matchesDept =
      !departmentFilter.value || r.department === departmentFilter.value
    return matchesQuery && matchesStatus && matchesDept
  })
})

const stats = computed(() => ({
  total: rows.value.length,
  confirmed: rows.value.filter((r) => r.status === 'CONFIRMED').length,
  checkedIn: rows.value.filter((r) => r.status === 'CHECKED_IN').length,
  capacity: event.value?.capacity ?? 0,
}))

function statusTone(status: string) {
  switch (status) {
    case 'CONFIRMED':
      return 'info'
    case 'CHECKED_IN':
      return 'success'
    case 'CANCELLED':
      return 'danger'
    default:
      return 'secondary'
  }
}

function statusLabel(status: string) {
  switch (status) {
    case 'CONFIRMED':
      return 'ยืนยันแล้ว'
    case 'CHECKED_IN':
      return 'เช็คอินแล้ว'
    case 'CANCELLED':
      return 'ยกเลิก'
    case 'NO_SHOW':
      return 'ไม่มา'
    default:
      return status
  }
}

function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return ''
  const str = String(value)
  // Wrap in quotes if contains comma, quote, newline, or carriage return
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function formatCheckInTime(iso: string | null): string {
  if (!iso) return ''
  return new Date(iso).toLocaleString('th-TH', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function exportCsv() {
  const rowsToExport = filteredRows.value

  if (rowsToExport.length === 0) {
    toast.add({
      severity: 'warn',
      summary: 'ไม่มีข้อมูลให้ export',
      detail: 'ลองปรับตัวกรองให้มีผลลัพธ์ก่อน',
      life: 2500,
    })
    return
  }

  const headers = [
    'ชื่อ-นามสกุล',
    'ชื่อเล่น',
    'Email',
    'แผนก',
    'สถานะ',
    'หมายเหตุ',
    'เวลาเช็คอิน',
    'วันที่ลงทะเบียน',
  ]

  const lines = rowsToExport.map((r) =>
    [
      r.name,
      r.nickname,
      r.email,
      r.department,
      statusLabel(r.status),
      r.note,
      formatCheckInTime(r.checkedInAt),
      formatCheckInTime(r.createdAt),
    ]
      .map(csvEscape)
      .join(','),
  )

  // UTF-8 BOM so Excel opens Thai text correctly
  const csv = '\uFEFF' + [headers.map(csvEscape).join(','), ...lines].join('\r\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const slug = (event.value?.title ?? 'event')
    .replace(/\s+/g, '-')
    .replace(/[^\w\u0E00-\u0E7F-]/g, '')
  const dateStamp = new Date().toISOString().slice(0, 10)
  const filename = `participants-${slug}-${dateStamp}.csv`

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  toast.add({
    severity: 'success',
    summary: 'Export สำเร็จ',
    detail: `ดาวน์โหลด ${rowsToExport.length} แถว → ${filename}`,
    life: 3000,
  })
}

function goCheckIn() {
  router.push({ name: 'admin-check-in', params: { id: props.id } })
}
</script>

<template>
  <div class="participants">
    <!-- Header -->
    <header class="page-head">
      <div>
        <RouterLink :to="{ name: 'home' }" class="back-link">
          <i class="pi pi-arrow-left"></i>
          หน้าหลัก
        </RouterLink>
        <h1>{{ event?.title ?? 'Event' }}</h1>
        <p class="sub">
          <i class="pi pi-users"></i>
          จัดการผู้เข้าร่วม ·
          {{ event?.dateLabel }} · {{ event?.location }}
        </p>
      </div>

      <div class="actions">
        <button type="button" class="btn btn--outline" @click="exportCsv">
          <i class="pi pi-download"></i>
          Export CSV
        </button>
        <button type="button" class="btn btn--primary" @click="goCheckIn">
          <i class="pi pi-qrcode"></i>
          เปิด Check-in
        </button>
      </div>
    </header>

    <!-- Stats -->
    <section class="stats">
      <article class="stat">
        <div class="stat__icon" data-tone="info">
          <i class="pi pi-user-plus"></i>
        </div>
        <div>
          <span class="stat__value">{{ stats.total }}</span>
          <span class="stat__label">ผู้ลงทะเบียน</span>
        </div>
      </article>
      <article class="stat">
        <div class="stat__icon" data-tone="success">
          <i class="pi pi-check-circle"></i>
        </div>
        <div>
          <span class="stat__value">{{ stats.checkedIn }}</span>
          <span class="stat__label">เช็คอินแล้ว</span>
        </div>
      </article>
      <article class="stat">
        <div class="stat__icon" data-tone="primary">
          <i class="pi pi-clock"></i>
        </div>
        <div>
          <span class="stat__value">{{ stats.confirmed }}</span>
          <span class="stat__label">รอเช็คอิน</span>
        </div>
      </article>
      <article class="stat">
        <div class="stat__icon" data-tone="warning">
          <i class="pi pi-chart-pie"></i>
        </div>
        <div>
          <span class="stat__value">
            {{ stats.capacity ? Math.round((stats.total / stats.capacity) * 100) : 0 }}%
          </span>
          <span class="stat__label">ของ capacity</span>
        </div>
      </article>
    </section>

    <!-- Filters -->
    <section class="toolbar">
      <div class="toolbar__search">
        <i class="pi pi-search"></i>
        <InputText
          v-model="searchQuery"
          placeholder="ค้นหาชื่อ · email · nickname"
        />
      </div>
      <Select
        v-model="statusFilter"
        :options="statusOptions"
        option-label="label"
        option-value="value"
        placeholder="สถานะ"
        class="toolbar__select"
      />
      <Select
        v-model="departmentFilter"
        :options="departmentOptions"
        option-label="label"
        option-value="value"
        placeholder="แผนก"
        class="toolbar__select"
      />
    </section>

    <!-- Table -->
    <section class="table-wrap">
      <LoadingSkeleton v-if="isLoading" variant="row" :count="5" />
      <EmptyState
        v-else-if="rows.length === 0"
        icon="pi-inbox"
        title="ยังไม่มีผู้ลงทะเบียน"
        description="รอพนักงานลงทะเบียนเข้างาน · อีเวนต์เพิ่งถูกประกาศ"
      />
      <DataTable
        v-else
        :value="filteredRows"
        striped-rows
        paginator
        :rows="10"
        :rows-per-page-options="[10, 20, 50]"
      >
        <Column header="ผู้เข้าร่วม">
          <template #body="{ data }">
            <div class="person">
              <span class="avatar">{{ data.avatarInitials }}</span>
              <div>
                <strong>{{ data.name }}</strong>
                <small>{{ data.nickname }} · {{ data.email }}</small>
              </div>
            </div>
          </template>
        </Column>
        <Column field="department" header="แผนก" sortable />
        <Column header="สถานะ">
          <template #body="{ data }">
            <Tag
              :value="statusLabel(data.status)"
              :severity="statusTone(data.status)"
            />
          </template>
        </Column>
        <Column field="note" header="หมายเหตุ">
          <template #body="{ data }">
            <span v-if="data.note" class="note">
              <i class="pi pi-comment"></i>
              {{ data.note }}
            </span>
            <span v-else class="muted">—</span>
          </template>
        </Column>
        <Column header="เวลาเช็คอิน">
          <template #body="{ data }">
            <span v-if="data.checkedInAt" class="time">
              <i class="pi pi-clock"></i>
              {{ new Date(data.checkedInAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) }}
            </span>
            <span v-else class="muted">—</span>
          </template>
        </Column>
      </DataTable>
    </section>
  </div>
</template>

<style scoped>
.participants {
  max-width: 1280px;
  margin: 0 auto;
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

/* Header */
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
  color: var(--color-text-primary);
}

.sub {
  margin-top: var(--space-1);
  font-size: var(--text-body-sm);
  color: var(--color-text-secondary);
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
}

.actions {
  display: flex;
  gap: var(--space-2);
}

/* Stats */
.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-4);
}

.stat {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
}

.stat__icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.stat__icon[data-tone='primary'] {
  background: var(--color-primary-subtle);
  color: var(--color-primary);
}
.stat__icon[data-tone='success'] {
  background: var(--color-success-subtle);
  color: var(--color-success-dark);
}
.stat__icon[data-tone='info'] {
  background: var(--color-info-subtle);
  color: var(--color-info-dark);
}
.stat__icon[data-tone='warning'] {
  background: var(--color-warning-subtle);
  color: var(--color-warning-dark);
}

.stat__value {
  display: block;
  font-size: var(--text-h3);
  font-weight: var(--weight-bold);
  line-height: var(--leading-tight);
}

.stat__label {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

/* Toolbar */
.toolbar {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-3);
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-lg);
  flex-wrap: wrap;
}

.toolbar__search {
  position: relative;
  flex: 1;
  min-width: 240px;
}

.toolbar__search i {
  position: absolute;
  left: var(--space-3);
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-tertiary);
  pointer-events: none;
}

.toolbar__search :deep(.p-inputtext) {
  width: 100%;
  padding-left: var(--space-8);
}

.toolbar__select :deep(.p-select) {
  min-width: 180px;
}

/* Table */
.table-wrap {
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.person {
  display: flex;
  align-items: center;
  gap: var(--space-2);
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
}

.person strong {
  display: block;
  color: var(--color-text-primary);
  font-size: var(--text-body-sm);
}

.person small {
  display: block;
  color: var(--color-text-secondary);
  font-size: var(--text-xs);
}

.note,
.time {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-body-sm);
  color: var(--color-text-primary);
}

.note i,
.time i {
  color: var(--color-primary);
  font-size: 14px;
}

.muted {
  color: var(--color-text-tertiary);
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
  transition:
    background var(--duration-fast),
    color var(--duration-fast),
    border-color var(--duration-fast);
}

.btn--primary {
  background: var(--color-primary);
  color: var(--color-text-inverse);
  border: 1px solid var(--color-primary);
}

.btn--primary:hover {
  background: var(--color-primary-hover);
}

.btn--outline {
  background: var(--color-bg-primary);
  color: var(--color-text-primary);
  border: 1px solid var(--color-border-medium);
}

.btn--outline:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

@media (max-width: 768px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
