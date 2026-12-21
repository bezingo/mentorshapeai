/**
 * Data the dashboard home needs. Everything here comes from real rows
 * (profile, offers, availability, goals, milestones, collaborations).
 * There is no sessions table yet, so sessions and streaks have no data source:
 * the UI shows honest empty states for them instead of numbers.
 */

export type SetupItemId =
  | 'photo-headline'
  | 'topics'
  | 'first-offer'
  | 'calendar'
  | 'university'
  | 'share-onelink'
  | 'first-goal'
  | 'first-request'

export interface SetupItem {
  id: SetupItemId
  href: string
  done: boolean
  /** Real detail to show once done, for example the topics the person picked. */
  detail?: string
}

export interface DashboardOffer {
  id: string
  title: string
  type: string | null
  priceCents: number | null
  currency: string | null
  durationMinutes: number | null
  isActive: boolean
}

export interface DashboardAvailabilitySlot {
  /** 0 = Sunday ... 6 = Saturday */
  dayOfWeek: number
  /** "HH:MM" or "HH:MM:SS" */
  startTime: string
  endTime: string
}

export interface DashboardMilestone {
  id: string
  title: string
  done: boolean
}

export interface DashboardGoal {
  id: string
  title: string
  statement: string | null
  milestones: DashboardMilestone[]
}

export interface DashboardCollaboration {
  id: string
  /** The signed-in person's side of this collaboration. */
  role: 'mentor' | 'mentee'
  status: string
  /** The other person. */
  personName: string
  personAvatar: string | null
  goalTitle: string | null
}

export interface DashboardHomeData {
  firstName: string
  profileId: string
  isMentor: boolean
  isMentee: boolean
  publicHandle: string | null
  orgName: string | null
  setupItems: SetupItem[]
  offers: DashboardOffer[]
  availability: DashboardAvailabilitySlot[]
  goal: DashboardGoal | null
  goalCount: number
  collaborations: DashboardCollaboration[]
}
