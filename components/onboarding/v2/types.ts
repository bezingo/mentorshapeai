export type OnboardingRole = 'mentor' | 'mentee' | 'both' | 'reverse' | 'org_admin'

export interface MilestoneDraft {
  id: string
  title: string
  targetDate: string
  whenLabel: string
  keep: boolean
}

export interface SharpenedGoalDraft {
  rawText: string
  outcome: string
  targetDate: string
  targetDateIso: string
  measure: string
  milestones: MilestoneDraft[]
  privacy: 'public' | 'mentors' | 'private'
  source?: 'ai' | 'draft' | 'manual'
}

export interface MentorOfferDraft {
  title: string
  isPaid: boolean
  priceAed: number
  durationMinutes: 30 | 45 | 60
}

export interface AffiliationDraft {
  orgId: string
  orgName: string
  orgShort: string
  kind: 'student' | 'alumni' | 'staff'
  programme: string
  graduationYear: string
  verificationEmail: string
  verificationCode: string
  inviteCode: string
  verified: boolean
  pendingReview: boolean
  showOnOneLink: boolean
  skipped: boolean
}

export interface NotificationPrefsDraft {
  bookings: boolean
  reminders: boolean
  streakAtRisk: boolean
  newPeople: boolean
  whatsappPhone: string
}

export interface FullOnboardingState {
  role: OnboardingRole
  displayName: string
  handle: string
  linkedinUrl: string
  headline: string
  bio: string
  topics: string[]
  mentorPreferences: string[]
  budget: 'free' | 'low' | 'any'
  goal: SharpenedGoalDraft | null
  mentorOffer: MentorOfferDraft
  reverseTopics: string[]
  reverseExchange: 'swap' | 'paid' | 'free'
  affiliation: AffiliationDraft
  notifications: NotificationPrefsDraft
  isOver18: boolean
  dateOfBirth: string
  guardianEmail: string
  consented: boolean
}
