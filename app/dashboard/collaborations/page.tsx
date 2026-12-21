import { Suspense } from 'react'
import { requireAuth, getCurrentProfile } from '@/lib/auth-helpers'
import { getOrgMembership } from '@/lib/auth/org-access'
import { createServiceClient } from '@/lib/supabase/service'
import type { Collaboration } from '@/components/collaborations/CollaborationCard'
import { CollaborationsView } from '@/components/dashboard/pages/collaborations-view'

export const metadata = {
  title: 'Collaborations | Mentorshape',
  description: 'View and manage your mentoring collaborations',
}

// The profile's public name lives in `public_handle`; the cards read it as `handle`.
const PEOPLE_AND_GOAL = `
  *,
  goal:goals!collaborations_goal_id_fkey(
    id,
    title,
    description,
    status,
    category
  ),
  mentor_profile:profiles!collaborations_mentor_profile_id_fkey(
    id,
    display_name,
    avatar_url,
    handle:public_handle
  ),
  mentee_profile:profiles!collaborations_mentee_profile_id_fkey(
    id,
    display_name,
    avatar_url,
    handle:public_handle
  )
`

const WITH_OFFER = `${PEOPLE_AND_GOAL},
  offer:mentor_offers!collaborations_offer_id_fkey(
    id,
    title,
    type,
    duration_minutes
  )
`

type Row = Omit<Collaboration, 'user_role'> & {
  mentor_profile_id: string
  mentee_profile_id: string
  start_date?: string | null
}

async function CollaborationsContent() {
  await requireAuth()
  const profile = await getCurrentProfile()

  if (!profile) {
    return <CollaborationsView state={{ kind: 'no-profile' }} />
  }

  const supabase = createServiceClient()
  const mine = `mentor_profile_id.eq.${profile.id},mentee_profile_id.eq.${profile.id}`

  // Full list first: people, goal, the offer that was requested, newest first.
  let { data, error } = await supabase
    .from('collaborations')
    .select(WITH_OFFER)
    .or(mine)
    .order('created_at', { ascending: false })

  if (error) {
    // Some databases do not link offers or record a creation time yet.
    // Show the list without those two details rather than an error.
    console.error('Collaborations: full query failed, loading the short list:', error.message)
    const short = await supabase.from('collaborations').select(PEOPLE_AND_GOAL).or(mine)
    data = short.data
    error = short.error
  }

  if (error) {
    console.error('Error fetching collaborations:', error)
    return <CollaborationsView state={{ kind: 'failed' }} />
  }

  const rows = (data ?? []) as unknown as Row[]
  const collaborations: Collaboration[] = rows.map((row) => ({
    ...row,
    offer: row.offer ?? null,
    created_at: row.created_at ?? row.start_date ?? null,
    user_role: row.mentor_profile_id === profile.id ? 'mentor' : 'mentee',
  }))

  const membership = await getOrgMembership(profile.id).catch(() => null)

  return (
    <CollaborationsView
      state={{
        kind: 'ready',
        collaborations,
        isLearner: Boolean(profile.is_mentee),
        isMentor: Boolean(profile.is_mentor),
        publicHandle: profile.public_handle ?? null,
        hasUniversity: Boolean(membership),
      }}
    />
  )
}

export default function CollaborationsPage() {
  return (
    <Suspense fallback={<CollaborationsView state={{ kind: 'loading' }} />}>
      <CollaborationsContent />
    </Suspense>
  )
}
