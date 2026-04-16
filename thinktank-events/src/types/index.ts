export type Role = 'EMPLOYEE' | 'HR' | 'C_LEVEL'

export type EventStatus =
  | 'DRAFT'
  | 'PUBLISHED'
  | 'REGISTRATION_OPEN'
  | 'ACTIVE'
  | 'CLOSED'

export interface User {
  id: string
  name: string
  nickname: string
  email: string
  department: string
  role: Role
  avatarInitials: string
}

export interface AgendaItem {
  time: string
  title: string
}

export interface Event {
  id: string
  title: string
  subtitle: string
  status: EventStatus
  dateLabel: string
  startAt: string
  endAt: string
  registrationDeadline: string
  location: string
  heroIcon: string
  agenda: AgendaItem[]
  registeredCount: number
  capacity: number
}

export interface Registration {
  id: string
  userId: string
  eventId: string
  nickname: string
  note?: string
  status: 'CONFIRMED' | 'CANCELLED' | 'NO_SHOW' | 'CHECKED_IN'
  checkedInAt?: string
  createdAt: string
}

export interface Team {
  id: string
  eventId: string
  name: string
  colorToken: string
  topic: string
  members: string[]
  rated: boolean
  averageScore?: number
}

export interface RatingCriterion {
  id: 'creativity' | 'feasibility' | 'presentation'
  label: string
  description: string
}

export interface TeamRating {
  teamId: string
  creativity: number
  feasibility: number
  presentation: number
  submittedAt: string
}

export const ROLE_LABELS: Record<Role, string> = {
  EMPLOYEE: 'พนักงาน',
  HR: 'HR Admin',
  C_LEVEL: 'C-Level',
}

export const ROLE_ICONS: Record<Role, string> = {
  EMPLOYEE: 'pi-user',
  HR: 'pi-id-card',
  C_LEVEL: 'pi-briefcase',
}

export const ROLE_COLOR_VAR: Record<Role, string> = {
  EMPLOYEE: 'var(--color-role-employee)',
  HR: 'var(--color-role-hr)',
  C_LEVEL: 'var(--color-role-clevel)',
}

export const RATING_CRITERIA: RatingCriterion[] = [
  {
    id: 'creativity',
    label: 'ความคิดสร้างสรรค์',
    description: 'ไอเดียใหม่ · แตกต่าง · มุมมองที่น่าสนใจ',
  },
  {
    id: 'feasibility',
    label: 'ความเป็นไปได้',
    description: 'นำไปใช้จริงได้ · ทรัพยากร budget สมเหตุสมผล',
  },
  {
    id: 'presentation',
    label: 'การนำเสนอ',
    description: 'ชัดเจน · น่าเชื่อ · เข้าใจง่าย',
  },
]
