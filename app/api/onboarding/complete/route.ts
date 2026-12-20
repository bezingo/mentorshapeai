import { NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { getSession, getCurrentProfile } from '@/lib/auth-helpers'
import { createServiceClient } from '@/lib/supabase/service'
import { isValidHandle } from '@/lib/utils/slug'
import { sendEmail } from '@/lib/email/client'
import { guardianConsentTemplate } from '@/lib/email/templates'

type InputRole = 'mentee' | 'mentor' | 'both' | 'reverse' | 'org_admin'
type DbRole = 'mentee' | 'mentor' | 'both' | 'org_admin'
type GoalCategory = 'finance' | 'career' | 'personal_growth' | 'entrepreneurship'

interface SharpenedGoalInput {
  outcome: string
  rawText?: string
  targetDateIso?: string
  measure?: string
  privacy?: 'public' | 'mentors' | 'private'
  milestones?: Array<{ title: string; targetDate?: string; keep?: boolean }>
  category?: GoalCategory
}

interface FirstOfferInput {
  title: string
  isPaid: boolean
  priceAed?: number
  durationMinutes?: number
}

interface AffiliationInput {
  orgId?: string
  orgName?: string
  kind?: 'student' | 'alumni' | 'staff'
  programme?: string
  graduationYear?: string
  verificationEmail?: string
  inviteCode?: string
  showOnOneLink?: boolean
}

interface OnboardingPayload {
  role: InputRole
  displayName: string
  handle?: string
  headline?: string
  bio?: string
  avatarUrl?: string
  topics?: string[]
  mentorPreferences?: string[]
  budget?: string
  reverseTopics?: string[]
  reverseExchange?: string
  goal?: SharpenedGoalInput
  goals?: Array<{ category: GoalCategory; description: string }>
  mentorOffer?: FirstOfferInput
  affiliation?: AffiliationInput
  orgInviteCode?: string
  skipOrg?: boolean
  notifications?: {
    bookings: boolean
    reminders: boolean
    streakAtRisk: boolean
    newPeople: boolean
    whatsappPhone?: string
  }
  dateOfBirth?: string
  guardianEmail?: string
  consented: boolean
}

function calculateExactAge(dobIso: string): number | null {
  const birth = new Date(dobIso)
  if (Number.isNaN(birth.getTime())) return null
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1
  }
  return age
}

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = (await request.json()) as OnboardingPayload
    const supabase = createServiceClient()

    const profile = await getCurrentProfile()
    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Map reverse mentor safely into the existing Postgres enum ('mentee'|'mentor'|'both'|'org_admin')
    const dbRole: DbRole =
      data.role === 'reverse'
        ? 'both'
        : data.role === 'mentor' ||
            data.role === 'mentee' ||
            data.role === 'both' ||
            data.role === 'org_admin'
          ? data.role
          : 'mentee'

    const isMentor = dbRole === 'mentor' || dbRole === 'both'
    const isMentee = dbRole === 'mentee' || dbRole === 'both'

    // Exact age gate calculation (fixes year-only & 365-day drift)
    const exactAge = data.dateOfBirth ? calculateExactAge(data.dateOfBirth) : null
    const isMinor = exactAge !== null && exactAge < 18

    // Safe defaults for minors (N2 & N4)
    const recordingConsent = isMinor ? false : false // Recording always requires explicit per-session consent
    const inviteOnlyOnelink = isMinor ? true : false

    // Optional OneLink handle validation & conflict check
    let validHandle: string | undefined
    if (data.handle) {
      const normalized = data.handle.trim().toLowerCase()
      if (isValidHandle(normalized).valid) {
        const { data: taken } = await supabase
          .from('profiles')
          .select('id')
          .eq('public_handle', normalized)
          .neq('id', profile.id)
          .maybeSingle()
        if (!taken) {
          validHandle = normalized
        }
      }
    }

    const combinedTopics = Array.from(
      new Set([...(data.topics || []), ...(data.reverseTopics || [])])
    ).slice(0, 12)

    const profileUpdate: Record<string, unknown> = {
      display_name: (data.displayName || profile.display_name || session.user.name || '').trim(),
      avatar_url: data.avatarUrl || profile.avatar_url,
      role: dbRole,
      is_mentor: isMentor,
      is_mentee: isMentee,
      date_of_birth: data.dateOfBirth || null,
      consent_given: Boolean(data.consented),
      consent_given_at: data.consented ? new Date().toISOString() : null,
      parent_email: data.guardianEmail || null,
      guardian_consent_pending: isMinor && Boolean(data.guardianEmail),
      guardian_consent_sent_at: isMinor && data.guardianEmail ? new Date().toISOString() : null,
      recording_consent: recordingConsent,
      invite_only_onelink: inviteOnlyOnelink,
      onboarding_state: 'completed',
      onboarding_completed_at: new Date().toISOString(),
    }

    if (validHandle) profileUpdate.public_handle = validHandle
    if (data.headline) profileUpdate.headline = data.headline.trim().slice(0, 200)
    if (data.bio) profileUpdate.bio = data.bio.trim().slice(0, 1500)
    if (combinedTopics.length > 0) profileUpdate.expertise_areas = combinedTopics

    const { error: profileError } = await supabase
      .from('profiles')
      .update(profileUpdate)
      .eq('id', profile.id)

    if (profileError) {
      console.error('Error updating profile during onboarding:', profileError)
      return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
    }

    // Dispatch real guardian consent row + email for under-18 users (fixes launch-blocker N4)
    if (isMinor && data.guardianEmail) {
      try {
        const token = randomBytes(32).toString('hex')
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        await supabase.from('guardian_consents').insert({
          profile_id: profile.id,
          guardian_email: data.guardianEmail.trim(),
          token,
          status: 'pending',
          expires_at: expiresAt,
        })
        const appUrl =
          process.env.NEXT_PUBLIC_APP_URL ||
          process.env.BETTER_AUTH_URL ||
          'https://mentorshape-app.vercel.app'
        const consentUrl = `${appUrl}/guardian-consent/${token}`
        const studentDisplay = (data.displayName || session.user.name || 'Your student').trim()
        const html = guardianConsentTemplate({
          studentName: studentDisplay,
          guardianName: 'Parent or Guardian',
          orgName: data.affiliation?.orgName || 'Mentorshape',
          consentUrl,
          language: 'en',
        })
        await sendEmail({
          to: data.guardianEmail.trim(),
          subject: `Parental consent required for ${studentDisplay}`,
          html,
          text: `${studentDisplay} signed up for Mentorshape and needs your guardian approval: ${consentUrl}`,
        })
      } catch (guardErr) {
        console.error('Guardian consent dispatch warning:', guardErr)
      }
    }

    // Claim org invite code if provided
    const inviteCode = data.affiliation?.inviteCode || data.orgInviteCode
    if (inviteCode && !data.skipOrg) {
      const { data: invite } = await supabase
        .from('org_invites')
        .select('id, org_id, role, status, expires_at')
        .eq('invite_code', inviteCode.trim().toUpperCase())
        .eq('status', 'pending')
        .maybeSingle()

      if (invite && (!invite.expires_at || new Date(invite.expires_at) >= new Date())) {
        await supabase.from('org_members').upsert(
          {
            org_id: invite.org_id,
            profile_id: profile.id,
            role: invite.role || 'mentee',
            status: 'active',
            joined_at: new Date().toISOString(),
          },
          { onConflict: 'org_id,profile_id' }
        )

        await supabase
          .from('org_invites')
          .update({
            status: 'claimed',
            claimed_by: profile.id,
            claimed_at: new Date().toISOString(),
          })
          .eq('id', invite.id)
      }
    }

    // Save sharpened mentee goal + milestones into real goals table AND onboarding_goals
    if (data.goal?.outcome?.trim()) {
      const goalCategory: GoalCategory = data.goal.category || 'career'
      const isPublic = data.goal.privacy !== 'private' && !isMinor
      try {
        const { data: createdGoal } = await supabase
          .from('goals')
          .insert({
            profile_id: profile.id,
            title: data.goal.outcome.trim().slice(0, 200),
            description: data.goal.rawText?.trim() || data.goal.outcome.trim(),
            refined_goal_statement: data.goal.outcome.trim(),
            success_definition: data.goal.measure?.trim() || null,
            category: goalCategory,
            duration_days: 60,
            status: 'active',
            is_public: isPublic,
          })
          .select('id')
          .single()

        if (createdGoal?.id && data.goal.milestones?.length) {
          const kept = data.goal.milestones.filter((m) => m.keep !== false && m.title.trim())
          if (kept.length > 0) {
            await supabase.from('goal_milestones').insert(
              kept.map((m, idx) => ({
                goal_id: createdGoal.id,
                title: m.title.trim().slice(0, 200),
                target_date: m.targetDate || null,
                status: 'not_started',
                sort_order: idx,
              }))
            )
          }
        }
      } catch (goalErr) {
        console.error('Error creating structured goal during onboarding:', goalErr)
      }

      try {
        await supabase.from('onboarding_goals').upsert(
          {
            profile_id: profile.id,
            category: goalCategory,
            description: data.goal.outcome.trim(),
            target_date: data.goal.targetDateIso || null,
            priority: 0,
          },
          { onConflict: 'profile_id,category' }
        )
      } catch (ogErr) {
        console.error('Error saving onboarding_goals row:', ogErr)
      }
    }

    // Legacy multi-goal payload support
    if (data.goals && data.goals.length > 0) {
      await supabase.from('onboarding_goals').upsert(
        data.goals.map((g, idx) => ({
          profile_id: profile.id,
          category: g.category,
          description: g.description,
          priority: idx,
        })),
        { onConflict: 'profile_id,category' }
      )
    }

    // Create first mentor offer if provided
    if (isMentor && data.mentorOffer?.title?.trim()) {
      try {
        const priceCents = data.mentorOffer.isPaid
          ? Math.max(0, Math.round((data.mentorOffer.priceAed || 0) * 100))
          : 0
        await supabase.from('mentor_offers').insert({
          mentor_profile_id: profile.id,
          type: 'free_collab',
          title: data.mentorOffer.title.trim().slice(0, 160),
          description: `One-to-one mentoring session (${data.mentorOffer.durationMinutes || 45} min)`,
          price_cents: priceCents,
          currency: 'AED',
          duration_minutes: data.mentorOffer.durationMinutes || 45,
          is_active: true,
        })
      } catch (offerErr) {
        console.error('Error creating first mentor offer:', offerErr)
      }
    }

    return NextResponse.json({
      success: true,
      profile: {
        id: profile.id,
        role: dbRole,
        handle: validHandle || profile.public_handle,
        isMinor,
        onboardingCompleted: true,
      },
    })
  } catch (error) {
    console.error('Error completing onboarding:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
