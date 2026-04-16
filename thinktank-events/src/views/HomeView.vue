<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { useEventsStore } from '@/stores/events'
import EventCard from '@/components/EventCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import LoadingSkeleton from '@/components/LoadingSkeleton.vue'
import { ROLE_LABELS } from '@/types'

const auth = useAuthStore()
const eventsStore = useEventsStore()

const { currentUser, currentRole } = storeToRefs(auth)
const { events, isLoading } = storeToRefs(eventsStore)

const stats = computed(() => {
  const totalEvents = events.value.length
  const openEvents = events.value.filter(
    (e) => e.status === 'REGISTRATION_OPEN',
  ).length
  const totalRegistered = events.value.reduce(
    (sum, e) => sum + e.registeredCount,
    0,
  )
  const totalCapacity = events.value.reduce((sum, e) => sum + e.capacity, 0)
  return [
    { icon: 'pi-calendar', label: 'อีเวนต์ทั้งหมด', value: totalEvents },
    { icon: 'pi-bolt', label: 'เปิดรับลงทะเบียน', value: openEvents },
    { icon: 'pi-users', label: 'ผู้เข้าร่วมสะสม', value: totalRegistered },
    {
      icon: 'pi-chart-bar',
      label: 'อัตราการเข้าร่วม',
      value: totalCapacity
        ? `${Math.round((totalRegistered / totalCapacity) * 100)}%`
        : '0%',
    },
  ]
})
</script>

<template>
  <div class="home">
    <!-- Hero -->
    <section class="hero">
      <div class="hero__content">
        <div class="hero__overline">
          <i class="pi pi-sparkles"></i>
          <span>Real Factory · Internal Platform</span>
        </div>
        <h1 class="hero__title">
          จุดประกายไอเดีย<br />
          สู่การเปลี่ยนแปลงจริง
        </h1>
        <p class="hero__subtitle">
          แพลตฟอร์มจัดอีเวนต์ภายในที่รวม Thinktank · Workshop ·
          Team Activity · Townhall · Training ไว้ในที่เดียว
        </p>

        <div v-if="currentUser" class="hero__greeting">
          <div class="avatar-lg">{{ currentUser.avatarInitials }}</div>
          <div>
            <small>สวัสดี {{ currentUser.nickname }}</small>
            <strong>คุณกำลังใช้งานในบทบาท {{ ROLE_LABELS[currentRole] }}</strong>
          </div>
        </div>
      </div>

      <div class="hero__visual" aria-hidden="true">
        <i class="pi pi-lightbulb"></i>
      </div>
    </section>

    <!-- Stats -->
    <section class="stats">
      <article v-for="s in stats" :key="s.label" class="stat">
        <div class="stat__icon">
          <i class="pi" :class="s.icon"></i>
        </div>
        <div class="stat__body">
          <span class="stat__value">{{ s.value }}</span>
          <span class="stat__label">{{ s.label }}</span>
        </div>
      </article>
    </section>

    <!-- Events -->
    <section class="events">
      <header class="section-head">
        <div>
          <span class="overline">
            <i class="pi pi-calendar"></i>
            อีเวนต์
          </span>
          <h2>กิจกรรมล่าสุด</h2>
        </div>
      </header>

      <LoadingSkeleton v-if="isLoading" variant="card" :count="2" />
      <div v-else-if="events.length > 0" class="events__grid">
        <EventCard v-for="e in events" :key="e.id" :event="e" />
      </div>
      <EmptyState
        v-else
        icon="pi-calendar-times"
        title="ยังไม่มีอีเวนต์ในตอนนี้"
        description="ลองกลับมาใหม่เร็วๆ นี้ · ทีม HR กำลังจัดเตรียมอีเวนต์ถัดไป"
      />
    </section>
  </div>
</template>

<style scoped>
.home {
  max-width: var(--size-container-xl, 1280px);
  margin: 0 auto;
  padding: var(--space-8) var(--space-6) var(--space-12);
  display: flex;
  flex-direction: column;
  gap: var(--space-10);
}

/* Hero */
.hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  gap: var(--space-8);
  padding: var(--space-10);
  border-radius: var(--radius-2xl);
  background: linear-gradient(
    135deg,
    var(--color-primary) 0%,
    var(--color-primary-dark) 100%
  );
  color: var(--color-text-inverse);
  overflow: hidden;
  box-shadow: var(--shadow-lg);
}

.hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at 90% 10%,
    color-mix(in srgb, var(--color-text-inverse) 15%, transparent),
    transparent 50%
  );
  pointer-events: none;
}

.hero__content {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.hero__overline {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
  letter-spacing: var(--tracking-wider);
  text-transform: uppercase;
  font-weight: var(--weight-semibold);
  color: color-mix(in srgb, var(--color-text-inverse) 85%, transparent);
}

.hero__overline i {
  font-size: 14px;
}

.hero__title {
  font-size: var(--text-display-sm);
  font-weight: var(--weight-bold);
  line-height: var(--leading-tight);
  letter-spacing: var(--tracking-tight);
}

.hero__subtitle {
  font-size: var(--text-body-lg);
  line-height: var(--leading-relaxed);
  color: color-mix(in srgb, var(--color-text-inverse) 90%, transparent);
  max-width: 52ch;
}

.hero__greeting {
  margin-top: var(--space-4);
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background: color-mix(in srgb, var(--color-text-inverse) 12%, transparent);
  border: 1px solid color-mix(in srgb, var(--color-text-inverse) 25%, transparent);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(8px);
  align-self: flex-start;
}

.hero__greeting small {
  display: block;
  font-size: var(--text-xs);
  color: color-mix(in srgb, var(--color-text-inverse) 80%, transparent);
}

.hero__greeting strong {
  display: block;
  font-size: var(--text-body-md);
  font-weight: var(--weight-semibold);
}

.avatar-lg {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-full);
  background: var(--color-text-inverse);
  color: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--weight-bold);
  font-size: var(--text-body-md);
}

.hero__visual {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero__visual i {
  font-size: 220px;
  color: color-mix(in srgb, var(--color-text-inverse) 25%, transparent);
  filter: drop-shadow(0 12px 32px rgba(0, 0, 0, 0.25));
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
  padding: var(--space-4) var(--space-5);
  background: var(--color-bg-primary);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
}

.stat__icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  background: var(--color-primary-subtle);
  color: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.stat__body {
  display: flex;
  flex-direction: column;
}

.stat__value {
  font-size: var(--text-h3);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
  line-height: var(--leading-tight);
}

.stat__label {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

/* Sections */
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: var(--space-4);
  margin-bottom: var(--space-5);
}

.section-head h2 {
  font-size: var(--text-h2);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
  letter-spacing: var(--tracking-tight);
}

.overline {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  letter-spacing: var(--tracking-wider);
  text-transform: uppercase;
  color: var(--color-primary);
  font-weight: var(--weight-semibold);
}

/* Events grid */
.events__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: var(--space-5);
}

/* Responsive */
@media (max-width: 1024px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }
  .hero {
    grid-template-columns: 1fr;
  }
  .hero__visual {
    display: none;
  }
}

@media (max-width: 640px) {
  .home {
    padding: var(--space-4) var(--space-3) var(--space-8);
    gap: var(--space-6);
  }
  .hero {
    padding: var(--space-6);
  }
  .hero__title {
    font-size: var(--text-h1);
  }
  .stats {
    grid-template-columns: 1fr 1fr;
  }
  .section-head h2 {
    font-size: var(--text-h3);
  }
}
</style>
