import { redirect } from 'next/navigation'
import { getCurrentProfile, getSession } from '@/lib/auth-helpers'
import { getOrgMembership } from '@/lib/auth/org-access'
import { createServiceClient } from '@/lib/supabase/service'
import { FeatureHub, type FeatureCardData } from '@/components/dashboard/feature-hub'
import { BecomeMentorCard } from '@/components/mentor/BecomeMentorCard'
import {
  FirstTimeSetupCard,
  type SetupChecklistItem,
} from '@/components/dashboard/FirstTimeSetupCard'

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
  const isCounselor = orgMembership?.role === 'admin'

  // Compute live first-time setup checklist completion (Screen 06)
  let hasGoals = false
  let hasOffers = false
  let hasAvailability = false
  let hasSessions = false

  try {
    const supabase = createServiceClient()
    const [goalsRes, offersRes, availRes, focusesRes] = await Promise.all([
      supabase.from('goals').select('id', { count: 'exact', head: true }).eq('profile_id', profile.id),
      supabase
        .from('mentor_offers')
        .select('id', { count: 'exact', head: true })
        .eq('mentor_profile_id', profile.id),
      supabase
        .from('mentor_availability')
        .select('id', { count: 'exact', head: true })
        .eq('mentor_profile_id', profile.id),
      supabase
        .from('collaborations')
        .select('id', { count: 'exact', head: true })
        .or(`mentee_profile_id.eq.${profile.id},mentor_profile_id.eq.${profile.id}`),
    ])
    hasGoals = (goalsRes.count ?? 0) > 0
    hasOffers = (offersRes.count ?? 0) > 0
    hasAvailability = (availRes.count ?? 0) > 0
    hasSessions = (focusesRes.count ?? 0) > 0
  } catch {
    // Non-blocking checklist counts
  }

  const hasPhotoOrHeadline = Boolean(profile.headline || profile.avatar_url)
  const hasTopics = Array.isArray(profile.expertise_areas) && profile.expertise_areas.length > 0
  const hasHandle = Boolean(profile.public_handle)

  const setupItems: SetupChecklistItem[] = profile.is_mentor
    ? [
        {
          id: 'photo-headline',
          title: 'Add a photo and headline',
          sub: hasPhotoOrHeadline ? 'Added to your profile' : 'Help learners recognise you quickly',
          href: '/dashboard/profile',
          done: hasPhotoOrHeadline,
        },
        {
          id: 'topics',
          title: 'Choose topics',
          sub: hasTopics
            ? (profile.expertise_areas as string[]).slice(0, 3).join(', ')
            : 'Pick areas you can guide people on',
          href: '/dashboard/mentor/profile',
          done: hasTopics,
        },
        {
          id: 'first-offer',
          title: 'Create your first offer',
          sub: 'A free 20-minute intro call works well to start',
          href: '/dashboard/mentor/offers',
          done: hasOffers,
        },
        {
          id: 'calendar',
          title: 'Connect your calendar',
          sub: "So people only see times you're free",
          href: '/dashboard/mentor/availability',
          done: hasAvailability,
        },
        {
          id: 'university',
          title: 'Add your university',
          sub: 'Students from your campus find their alumni first',
          href: '/dashboard/org',
          done: Boolean(orgMembership),
        },
        {
          id: 'share-onelink',
          title: 'Share your OneLink',
          sub: 'LinkedIn, Instagram bio, email signature',
          href: hasHandle ? `/m/${profile.public_handle}` : '/dashboard/profile',
          done: hasHandle && hasOffers,
        },
      ]
    : [
        {
          id: 'photo-headline',
          title: 'Add a photo and headline',
          sub: hasPhotoOrHeadline ? 'Added to your profile' : 'Tell mentors where you are today',
          href: '/dashboard/profile',
          done: hasPhotoOrHeadline,
        },
        {
          id: 'first-goal',
          title: 'Sharpen your first goal',
          sub: 'Turn your idea into a clear outcome with milestones',
          href: '/dashboard/mentee/goals/new',
          done: hasGoals,
        },
        {
          id: 'topics',
          title: 'Pick your focus topics',
          sub: hasTopics
            ? (profile.expertise_areas as string[]).slice(0, 3).join(', ')
            : 'Helps match you with the right mentors',
          href: '/dashboard/profile',
          done: hasTopics,
        },
        {
          id: 'university',
          title: 'Add your university',
          sub: 'Get matched with alumni from your campus first',
          href: '/dashboard/org',
          done: Boolean(orgMembership),
        },
        {
          id: 'first-request',
          title: 'Request your first session',
          sub: 'Book a free intro call with a mentor',
          href: '/dashboard/collaborations',
          done: hasSessions,
        },
        {
          id: 'share-onelink',
          title: 'Share your OneLink',
          sub: 'Let mentors discover your public goal',
          href: hasHandle ? `/m/${profile.public_handle}` : '/dashboard/profile',
          done: hasHandle && hasGoals,
        },
      ]

  const features: FeatureCardData[] = []

  if (profile.is_mentee) {
    features.push({
      title: 'My Goals',
      description: 'Set, track, and achieve your personal and professional goals.',
      icon: 'target',
      links: [
        { label: 'View Goals', href: '/dashboard/mentee/goals', icon: 'target' },
        { label: 'Create New Goal', href: '/dashboard/mentee/goals/new', icon: 'plus' },
      ],
    })
  }

  features.push({
    title: 'Collaborations',
    description: 'Your mentoring relationships and shared progress.',
    icon: 'users',
    links: [{ label: 'View Collaborations', href: '/dashboard/collaborations', icon: 'users' }],
  })

  features.push({
    title: 'Focuses',
    description: 'Focus sessions and areas you are working on with mentors.',
    icon: 'calendar',
    links: [{ label: 'View Focuses', href: '/dashboard/focuses', icon: 'calendar' }],
  })

  if (profile.is_mentor) {
    features.push({
      title: 'Mentor Area',
      description: 'Manage your mentees, availability, and mentoring offers.',
      icon: 'users',
      links: [
        { label: 'Mentor Dashboard', href: '/dashboard/mentor', icon: 'users' },
        { label: 'Availability', href: '/dashboard/mentor/availability', icon: 'clock' },
        { label: 'Offers', href: '/dashboard/mentor/offers', icon: 'package' },
      ],
    })
  }

  if (isCounselor) {
    features.push({
      title: 'Counselor Area',
      description: `School tools for ${orgMembership?.org.name ?? 'your organization'}: rosters, pairs, and reports.`,
      icon: 'graduation',
      links: [
        { label: 'Counselor Dashboard', href: '/dashboard/counselor', icon: 'graduation' },
        { label: 'Mentor–Mentee Pairs', href: '/dashboard/counselor/pairs', icon: 'users' },
        { label: 'Import Roster (CSV)', href: '/dashboard/counselor/import', icon: 'plus' },
      ],
    })
  }

  features.push({
    title: 'Profile & Settings',
    description: 'Update your public profile and account preferences.',
    icon: 'user',
    links: [
      { label: 'My Profile', href: '/dashboard/profile', icon: 'user' },
      { label: 'Settings', href: '/dashboard/settings', icon: 'settings' },
    ],
  })

  const displayName = profile.display_name || session.user.name || session.user.email
  const firstName = displayName.split(' ')[0] || displayName

  return (
    <div className="space-y-8">
      <FirstTimeSetupCard
        firstName={firstName}
        isMentor={Boolean(profile.is_mentor)}
        publicHandle={profile.public_handle}
        items={setupItems}
        hasSessions={hasSessions}
      />

      <FeatureHub features={features} />

      {profile.is_mentee && !profile.is_mentor && <BecomeMentorCard compact />}
    </div>
  )
}
