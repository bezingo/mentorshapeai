import { createServiceClient } from '@/lib/supabase/service'
import type {
  DashboardAvailabilitySlot,
  DashboardCollaboration,
  DashboardGoal,
  DashboardHomeData,
  DashboardOffer,
  SetupItem,
} from '@/components/dashboard/types'

/**
 * Loads everything the dashboard home shows, from real rows only.
 *
 * Every query is small and independent on purpose: plain column selects,
 * no foreign-key joins and no ordering on columns that some tables lack.
 * If one query fails, that widget falls back to its empty state and the
 * rest of the page still renders.
 */

interface ProfileLike {
  id: string
  is_mentor?: boolean | null
  is_mentee?: boolean | null
  public_handle?: string | null
  headline?: string | null
  avatar_url?: string | null
  expertise_areas?: string[] | null
}

type Row = Record<string, unknown>

/** Runs a query and returns its rows, or an empty list when it fails. */
async function rows(label: string, query: PromiseLike<{ data: unknown; error: unknown }>): Promise<Row[]> {
  try {
    const { data, error } = await query
    if (error) {
      console.error(`[dashboard] ${label} query failed:`, error)
      return []
    }
    return Array.isArray(data) ? (data as Row[]) : []
  } catch (error) {
    console.error(`[dashboard] ${label} query threw:`, error)
    return []
  }
}

const str = (value: unknown): string | null => (typeof value === 'string' && value.trim() ? value : null)
const num = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null)

export async function loadDashboardHome(
  profile: ProfileLike,
  options: { firstName: string; orgName: string | null; hasOrg: boolean }
): Promise<DashboardHomeData> {
  const isMentor = Boolean(profile.is_mentor)
  const publicHandle = str(profile.public_handle)

  let offers: DashboardOffer[] = []
  let availability: DashboardAvailabilitySlot[] = []
  let goal: DashboardGoal | null = null
  let nextSession: DashboardHomeData['nextSession'] = null
  let goalCount = 0
  let collaborations: DashboardCollaboration[] = []

  try {
    const supabase = createServiceClient()

    const [offerRows, availabilityRows, goalRows, collaborationRows] = await Promise.all([
      isMentor
        ? rows(
            'offers',
            supabase
              .from('mentor_offers')
              .select('id, title, type, price_cents, currency, duration_minutes, is_active, sort_order')
              .eq('mentor_profile_id', profile.id)
              .order('sort_order', { ascending: true })
          )
        : Promise.resolve([]),
      isMentor
        ? rows(
            'availability',
            supabase
              .from('mentor_availability')
              .select('day_of_week, start_time, end_time, is_active')
              .eq('profile_id', profile.id)
          )
        : Promise.resolve([]),
      rows(
        'goals',
        supabase
          .from('goals')
          .select('id, title, description, refined_goal_statement, status, created_at')
          .eq('profile_id', profile.id)
          .order('created_at', { ascending: false })
      ),
      rows(
        'collaborations',
        supabase
          .from('collaborations')
          .select('id, goal_id, mentor_profile_id, mentee_profile_id, status')
          .or(`mentee_profile_id.eq.${profile.id},mentor_profile_id.eq.${profile.id}`)
          .limit(50)
      ),
    ])

    const { data: session, error: sessionError } = await supabase.from('focuses')
      .select('id, scheduled_at, meeting_url, collaborations!inner(mentor_profile_id, mentee_profile_id, request_message)')
      .or(`mentor_profile_id.eq.${profile.id},mentee_profile_id.eq.${profile.id}`, {referencedTable: 'collaborations'})
      .eq('status', 'scheduled').gte('scheduled_at', new Date().toISOString())
      .order('scheduled_at').limit(1).maybeSingle()
    if (sessionError) console.error('[dashboard] next session query failed:', sessionError.code)
    if (session) {
      const collaboration = Array.isArray(session.collaborations) ? session.collaborations[0] : session.collaborations
      nextSession = {id: session.id, at: session.scheduled_at, url: session.meeting_url, question: collaboration?.request_message}
    }

    offers = offerRows.map((row) => ({
      id: String(row.id),
      title: str(row.title) ?? '',
      type: str(row.type),
      priceCents: num(row.price_cents),
      currency: str(row.currency),
      durationMinutes: num(row.duration_minutes),
      isActive: row.is_active !== false,
    }))

    availability = availabilityRows
      .filter((row) => row.is_active !== false)
      .map((row) => ({
        dayOfWeek: num(row.day_of_week) ?? 0,
        startTime: str(row.start_time) ?? '',
        endTime: str(row.end_time) ?? '',
      }))

    goalCount = goalRows.length
    const currentGoal = goalRows.find((row) => row.status === 'active') ?? goalRows[0]

    // Second round: rows that depend on the first round
    const otherProfileIds = Array.from(
      new Set(
        collaborationRows
          .map((row) => (row.mentor_profile_id === profile.id ? row.mentee_profile_id : row.mentor_profile_id))
          .filter((id): id is string => typeof id === 'string')
      )
    )
    const collaborationGoalIds = Array.from(
      new Set(collaborationRows.map((row) => row.goal_id).filter((id): id is string => typeof id === 'string'))
    )

    const [milestoneRows, personRows, collaborationGoalRows] = await Promise.all([
      currentGoal
        ? rows(
            'milestones',
            supabase
              .from('goal_milestones')
              .select('id, title, status, sort_order')
              .eq('goal_id', String(currentGoal.id))
              .order('sort_order', { ascending: true })
          )
        : Promise.resolve([]),
      otherProfileIds.length
        ? rows('people', supabase.from('profiles').select('id, display_name, avatar_url').in('id', otherProfileIds))
        : Promise.resolve([]),
      collaborationGoalIds.length
        ? rows('collaboration goals', supabase.from('goals').select('id, title').in('id', collaborationGoalIds))
        : Promise.resolve([]),
    ])

    if (currentGoal) {
      goal = {
        id: String(currentGoal.id),
        title: str(currentGoal.title) ?? '',
        statement: str(currentGoal.refined_goal_statement) ?? str(currentGoal.description),
        milestones: milestoneRows.map((row) => ({
          id: String(row.id),
          title: str(row.title) ?? '',
          done: row.status === 'completed',
        })),
      }
    }

    const people = new Map(personRows.map((row) => [String(row.id), row]))
    const goalTitles = new Map(collaborationGoalRows.map((row) => [String(row.id), str(row.title)]))

    collaborations = collaborationRows.map((row) => {
      const role: 'mentor' | 'mentee' = row.mentor_profile_id === profile.id ? 'mentor' : 'mentee'
      const otherId = role === 'mentor' ? row.mentee_profile_id : row.mentor_profile_id
      const person = typeof otherId === 'string' ? people.get(otherId) : undefined
      return {
        id: String(row.id),
        role,
        status: str(row.status) ?? 'pending',
        personName: str(person?.display_name) ?? '',
        personAvatar: str(person?.avatar_url),
        goalTitle: typeof row.goal_id === 'string' ? (goalTitles.get(row.goal_id) ?? null) : null,
      }
    })
  } catch (error) {
    // Missing database settings or a network failure: show empty states, not a crash
    console.error('[dashboard] could not load home data:', error)
  }

  // New profiles get the learner flag by default, so a mentor only sees learner
  // widgets once they have actually written a goal. Everyone else is a learner.
  const isMentee = !isMentor || (Boolean(profile.is_mentee) && goalCount > 0)

  // First-time setup steps (flow 25), computed from the same real rows
  const topics = Array.isArray(profile.expertise_areas) ? profile.expertise_areas.filter(Boolean) : []
  const hasPhotoOrHeadline = Boolean(profile.headline || profile.avatar_url)
  const hasTopics = topics.length > 0
  const topicsDetail = hasTopics ? topics.slice(0, 3).join(', ') : undefined
  const hasOffers = offers.length > 0
  const hasGoals = goalCount > 0
  const oneLinkHref = publicHandle ? `/m/${publicHandle}` : '/dashboard/profile#onelink'

  const setupItems: SetupItem[] = isMentor
    ? [
        { id: 'photo-headline', href: '/dashboard/profile', done: hasPhotoOrHeadline },
        { id: 'topics', href: '/dashboard/mentor/profile', done: hasTopics, detail: topicsDetail },
        { id: 'first-offer', href: '/dashboard/mentor/offers', done: hasOffers },
        { id: 'calendar', href: '/dashboard/mentor/availability', done: availability.length > 0 },
        { id: 'university', href: '/dashboard/settings/university', done: options.hasOrg, detail: options.orgName ?? undefined },
        { id: 'share-onelink', href: oneLinkHref, done: Boolean(publicHandle) && hasOffers },
      ]
    : [
        { id: 'photo-headline', href: '/dashboard/profile', done: hasPhotoOrHeadline },
        { id: 'first-goal', href: '/dashboard/mentee/goals/new', done: hasGoals },
        { id: 'topics', href: '/dashboard/profile', done: hasTopics, detail: topicsDetail },
        { id: 'university', href: '/dashboard/settings/university', done: options.hasOrg, detail: options.orgName ?? undefined },
        { id: 'first-request', href: '/dashboard/collaborations', done: collaborations.length > 0 },
        { id: 'share-onelink', href: oneLinkHref, done: Boolean(publicHandle) && hasGoals },
      ]

  return {
    nextSession,
    firstName: options.firstName,
    profileId: profile.id,
    isMentor,
    isMentee,
    publicHandle,
    orgName: options.orgName,
    setupItems,
    offers,
    availability,
    goal,
    goalCount,
    collaborations,
  }
}
