import { requireAuth, getCurrentProfile } from '@/lib/auth-helpers'
import { getOrgMembership } from '@/lib/auth/org-access'
import { createServiceClient } from '@/lib/supabase/service'
import { SettingsView, type SettingsSummary } from '@/components/dashboard/pages/settings-view'

export const metadata = {
  title: 'Settings | Mentorshape',
}

type Row = Record<string, unknown>

/** Rows for one settings line, or an empty list when that table cannot be read. */
async function rows(label: string, query: PromiseLike<{ data: unknown; error: unknown }>): Promise<Row[]> {
  try {
    const { data, error } = await query
    if (error) {
      console.error(`[settings] ${label} query failed:`, error)
      return []
    }
    return Array.isArray(data) ? (data as Row[]) : []
  } catch (error) {
    console.error(`[settings] ${label} query threw:`, error)
    return []
  }
}

/** Minutes between two "HH:MM[:SS]" times on the same day. */
function minutesBetween(start: unknown, end: unknown): number {
  const toMinutes = (value: unknown) => {
    if (typeof value !== 'string') return null
    const [hours, minutes] = value.split(':').map(Number)
    return Number.isFinite(hours) && Number.isFinite(minutes) ? hours * 60 + minutes : null
  }
  const from = toMinutes(start)
  const to = toMinutes(end)
  return from !== null && to !== null && to > from ? to - from : 0
}

export default async function SettingsPage() {
  await requireAuth()
  const profile = await getCurrentProfile()

  const isMentor = Boolean(profile?.is_mentor)
  const isLearner = Boolean(profile?.is_mentee) || !isMentor

  const summary: SettingsSummary = {
    displayName: profile?.display_name ?? null,
    publicHandle: profile?.public_handle ?? null,
    universityName: null,
    isMentor,
    isLearner,
    offersActive: 0,
    offersTotal: 0,
    weeklyHours: 0,
    topicCount: Array.isArray(profile?.expertise_areas) ? profile.expertise_areas.length : 0,
    goalCount: 0,
  }

  if (profile) {
    const supabase = createServiceClient()
    const [membership, offerRows, availabilityRows, goalRows] = await Promise.all([
      getOrgMembership(profile.id).catch(() => null),
      isMentor
        ? rows('offers', supabase.from('mentor_offers').select('id, is_active').eq('mentor_profile_id', profile.id))
        : Promise.resolve([]),
      isMentor
        ? rows(
            'availability',
            supabase.from('mentor_availability').select('start_time, end_time, is_active').eq('profile_id', profile.id)
          )
        : Promise.resolve([]),
      isLearner ? rows('goals', supabase.from('goals').select('id').eq('profile_id', profile.id)) : Promise.resolve([]),
    ])

    summary.universityName = membership?.org?.name ?? null
    summary.offersTotal = offerRows.length
    summary.offersActive = offerRows.filter((row) => row.is_active !== false).length
    const minutes = availabilityRows
      .filter((row) => row.is_active !== false)
      .reduce((total, row) => total + minutesBetween(row.start_time, row.end_time), 0)
    summary.weeklyHours = Math.round((minutes / 60) * 10) / 10
    summary.goalCount = goalRows.length
  }

  return <SettingsView summary={summary} />
}
