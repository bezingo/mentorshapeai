import Link from 'next/link'
import { requireAuth, getCurrentProfile } from '@/lib/auth-helpers'
import { createServiceClient } from '@/lib/supabase/service'
import { PageShell, PageHeader, Panel } from '@/components/dashboard/page-kit'
import { RequestForm } from './request-form'

export default async function RequestPage({searchParams}: {
  searchParams: Promise<{mentor?: string; offer?: string}>
}) {
  await requireAuth()
  const profile = await getCurrentProfile()
  if (!profile?.is_mentee) return <PageShell>A learner profile is needed to request a session.</PageShell>
  const { mentor, offer } = await searchParams
  const db = createServiceClient()
  let available = db.from('mentor_offers')
    .select('id, title, mentor_profile_id, profiles!inner(display_name, public_handle)')
    .eq('is_active', true).eq('payment_required', false).eq('type', 'free_collab')
    .or('price_cents.eq.0,price_cents.is.null').neq('mentor_profile_id', profile.id)
    .eq('profiles.is_mentor', true).eq('profiles.invite_only_onelink', false)
    .not('profiles.public_handle', 'is', null).order('title')
  if (mentor) available = available.eq('profiles.public_handle', mentor)
  const [offers, goals] = await Promise.all([available,
    db.from('goals').select('id, title').eq('profile_id', profile.id).in('status', ['active','draft']).order('created_at', { ascending: false }),
  ])
  return <PageShell>
    <PageHeader title="Request a free session" description="Choose a mentor’s offer and the goal you want to discuss." />
    <Panel>
      {offers.error || goals.error ? <p>Offers or goals could not be loaded. Refresh to try again.</p>
        : !goals.data.length ? <Link className="underline" href="/dashboard/mentee/goals/new">Create a goal to request a session</Link>
        : !offers.data.length ? <p>No free sessions are available{mentor ? ' from this mentor' : ''} yet.</p>
        : <RequestForm goals={goals.data} initialOffer={offer} offers={offers.data.map(row => {
          const person = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles
          return {id: row.id, mentorId: row.mentor_profile_id, label: [person.display_name || person.public_handle, row.title].join(' · ')}
        })} />}
    </Panel>
  </PageShell>
}
