import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
      meta: { layout: 'app' },
    },
    {
      path: '/events/:id',
      name: 'event-detail',
      component: () => import('@/views/EventDetailView.vue'),
      meta: { layout: 'app' },
      props: true,
    },
    {
      path: '/events/:id/register',
      name: 'register',
      component: () => import('@/views/RegisterView.vue'),
      meta: { layout: 'app' },
      props: true,
    },
    {
      path: '/events/:id/register/success',
      name: 'register-success',
      component: () => import('@/views/RegisterSuccessView.vue'),
      meta: { layout: 'app' },
      props: true,
    },
    {
      path: '/events/:id/admin/participants',
      name: 'admin-participants',
      component: () => import('@/views/hr/ParticipantsView.vue'),
      meta: { layout: 'app', requiresRole: 'HR' },
      props: true,
    },
    {
      path: '/events/:id/admin/check-in',
      name: 'admin-check-in',
      component: () => import('@/views/hr/CheckInView.vue'),
      meta: { layout: 'app', requiresRole: 'HR' },
      props: true,
    },
    {
      path: '/events/:id/judge/rate',
      name: 'judge-rate',
      component: () => import('@/views/clevel/RateTeamsView.vue'),
      meta: { layout: 'app', requiresRole: 'C_LEVEL' },
      props: true,
    },
    {
      path: '/events/:id/judge/rate/:teamId',
      name: 'judge-rate-team',
      component: () => import('@/views/clevel/RateTeamDetailView.vue'),
      meta: { layout: 'app', requiresRole: 'C_LEVEL' },
      props: true,
    },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (auth.users.length === 0) {
    await auth.fetchUsers()
  }

  const required = to.meta.requiresRole as string | undefined
  if (required && auth.currentRole !== required) {
    auth.switchRole(required as 'EMPLOYEE' | 'HR' | 'C_LEVEL')
  }
})

export default router
