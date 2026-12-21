import { requireAuth, getCurrentProfile } from '@/lib/auth-helpers'
import { getOrgMembership } from '@/lib/auth/org-access'
import { UniversityView } from '@/components/dashboard/pages/university-view'

export const metadata = {
  title: 'University | Mentorshape',
}

/** Where any member joins their university, or sees the one they belong to. */
export default async function UniversitySettingsPage() {
  await requireAuth()
  const profile = await getCurrentProfile()
  const membership = profile ? await getOrgMembership(profile.id).catch(() => null) : null

  return (
    <UniversityView
      membership={membership ? { name: membership.org?.name ?? '', role: membership.role } : null}
    />
  )
}
