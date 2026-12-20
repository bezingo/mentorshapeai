import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'

export interface OnboardingMatchCard {
  id: string
  name: string
  handle?: string
  tone: 'sky' | 'lime'
  line: string
  why: string
  isSample?: boolean
}

const SAMPLE_MENTORS: OnboardingMatchCard[] = [
  {
    id: 'sample-mentor-1',
    name: 'Sara Haddad',
    tone: 'sky',
    line: 'Group PM, fintech · Dunes alum',
    why: 'SAME PATH: ANALYST TO PM',
    isSample: true,
  },
  {
    id: 'sample-mentor-2',
    name: 'Karim Mansour',
    tone: 'sky',
    line: 'Founder, 2 exits',
    why: 'HIRES JUNIOR PMS',
    isSample: true,
  },
  {
    id: 'sample-mentor-3',
    name: 'Nora Saeed',
    tone: 'sky',
    line: 'Design director',
    why: 'FREE THIS WEEK',
    isSample: true,
  },
]

const SAMPLE_MENTEES: OnboardingMatchCard[] = [
  {
    id: 'sample-mentee-1',
    name: 'Omar Rahman',
    tone: 'lime',
    line: 'Analyst to PM by April',
    why: 'YOUR TOPIC: CAREER CHANGE',
    isSample: true,
  },
  {
    id: 'sample-mentee-2',
    name: 'Mira Das',
    tone: 'lime',
    line: 'Marketing internship this summer',
    why: 'DUNES STUDENT',
    isSample: true,
  },
  {
    id: 'sample-mentee-3',
    name: 'Leen Haddad',
    tone: 'lime',
    line: 'Climate start-up, pre-seed',
    why: 'ASKED FOR HIRING HELP',
    isSample: true,
  },
]

/**
 * GET /api/onboarding/matches?role=mentee|mentor|both|reverse
 * Returns 3 real matches when available in Supabase, falling back cleanly to labeled samples.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const role = searchParams.get('role') || 'mentee'
  const menteeLike = role === 'mentee'
  const fallback = menteeLike ? SAMPLE_MENTORS : SAMPLE_MENTEES

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ data: fallback })
  }

  try {
    const supabase = createServiceClient()

    if (menteeLike) {
      const { data: mentors } = await supabase
        .from('profiles')
        .select('id, display_name, public_handle, headline, expertise_areas')
        .eq('is_mentor', true)
        .not('display_name', 'is', null)
        .limit(3)

      if (mentors && mentors.length > 0) {
        const liveCards: OnboardingMatchCard[] = mentors.map((m) => ({
          id: m.id,
          name: m.display_name || 'Mentor',
          handle: m.public_handle || undefined,
          tone: 'sky',
          line: m.headline || 'Mentor on mentorshape',
          why:
            Array.isArray(m.expertise_areas) && m.expertise_areas[0]
              ? `TOPIC: ${String(m.expertise_areas[0]).toUpperCase()}`
              : 'ACTIVE MENTOR',
          isSample: false,
        }))
        return NextResponse.json({ data: liveCards })
      }
    } else {
      const { data: goals } = await supabase
        .from('goals')
        .select('id, title, category, profile:profiles(display_name, public_handle)')
        .eq('is_public', true)
        .limit(3)

      if (goals && goals.length > 0) {
        const liveCards: OnboardingMatchCard[] = goals.map((g) => {
          const prof = Array.isArray(g.profile) ? g.profile[0] : g.profile
          return {
            id: g.id,
            name: prof?.display_name || 'Mentee',
            handle: prof?.public_handle || undefined,
            tone: 'lime',
            line: g.title || 'Looking for mentoring support',
            why: g.category ? `TOPIC: ${String(g.category).toUpperCase()}` : 'OPEN GOAL',
            isSample: false,
          }
        })
        return NextResponse.json({ data: liveCards })
      }
    }
  } catch (err) {
    console.error('Error loading onboarding matches:', err)
  }

  return NextResponse.json({ data: fallback })
}
