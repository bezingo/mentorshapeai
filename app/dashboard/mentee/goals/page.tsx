import { getCurrentProfile, requireMentee } from '@/lib/auth-helpers'
import { createServiceClient } from '@/lib/supabase/service'
import { GoalsView, type GoalListItem } from '@/components/dashboard/pages/goals-view'

export const metadata = {
  title: 'My goals | Mentorshape',
}

export default async function GoalsPage() {
  await requireMentee()
  const profile = await getCurrentProfile()

  if (!profile) {
    return <GoalsView goals={[]} failed />
  }

  // Use service client to bypass RLS since we've already verified authorization
  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from('goals')
    .select('id, title, description, status, duration_days')
    .eq('profile_id', profile.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching goals:', error)
  }

  const goals: GoalListItem[] = (data ?? []).map((goal) => ({
    id: goal.id,
    title: goal.title,
    description: goal.description,
    status: goal.status,
    durationDays: goal.duration_days,
  }))

  return <GoalsView goals={goals} failed={Boolean(error)} />
}
