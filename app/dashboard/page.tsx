import { redirect } from 'next/navigation'
import { getCurrentProfile, getSession } from '@/lib/auth-helpers'
import { getOrgMembership } from '@/lib/auth/org-access'
import { DashboardHome } from '@/components/dashboard/dashboard-home'
import { loadDashboardHome } from '@/lib/dashboard/home-data'

export default async function DashboardPage() {
  const session = await getSession()

  if (!session) {
    redirect('/sign-in')
  }

  const profile = await getCurrentProfile()

  if (!profile) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-title-1-medium text-text-primary">Error setting up profile</h1>
          <p className="mt-1 text-body-regular text-text-secondary">
            We couldn&apos;t create your profile. Please try refreshing the page.
          </p>
        </div>
        <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-xs">
          <p className="text-body-regular text-text-secondary">
            If this issue persists, please contact support.
          </p>
        </div>
      </div>
    )
  }

  // Redirect brand-new users who haven't completed onboarding yet
  if (profile.onboarding_state && profile.onboarding_state !== 'completed') {
    redirect('/onboarding')
  }

  const orgMembership = await getOrgMembership(profile.id)

  const displayName = profile.display_name || session.user.name || session.user.email
  const firstName = displayName.split(' ')[0] || displayName

  // Real rows only: offers, open times, goals, milestones and collaborations.
  // Each widget falls back to its own empty state when it has nothing to show.
  const data = await loadDashboardHome(profile, {
    firstName,
    orgName: orgMembership?.org?.name ?? null,
    hasOrg: Boolean(orgMembership),
  })

  return <DashboardHome data={data} />
}
