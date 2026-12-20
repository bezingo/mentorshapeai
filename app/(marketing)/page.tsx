import { getSession } from '@/lib/auth-helpers'
import { MentorshapeLanding } from '@/components/landing/MentorshapeLanding'

export default async function MarketingLandingPage() {
  const session = await getSession()
  return <MentorshapeLanding isAuthenticated={!!session} />
}
