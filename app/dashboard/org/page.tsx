import { redirect } from 'next/navigation'
import { getCurrentProfile } from '@/lib/auth-helpers'
import { getOrgMembership } from '@/lib/auth/org-access'

/**
 * School admins go to the school workspace. Everyone else goes to the page
 * where a member joins a university, instead of an admin screen they cannot use.
 */
export default async function OrgPage() {
  const profile = await getCurrentProfile()
  const membership = profile ? await getOrgMembership(profile.id).catch(() => null) : null

  redirect(membership?.role === 'admin' ? '/dashboard/org/workspace' : '/dashboard/settings/university')
}
