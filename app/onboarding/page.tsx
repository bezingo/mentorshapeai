'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { useSession } from '@/lib/auth-client'
import { useI18n } from '@/lib/i18n'
import { LanguageToggle } from '@/components/ui/language-toggle'
import { AscentLogo } from '@/components/auth/AscentLogo'
import { RolePickerStep } from '@/components/onboarding/v2/RolePickerStep'
import { ProfileImportStep } from '@/components/onboarding/v2/ProfileImportStep'
import { RoleSetupStep } from '@/components/onboarding/v2/RoleSetupStep'
import { UniversityAffiliationStep } from '@/components/onboarding/v2/UniversityAffiliationStep'
import { NotificationsConsentStep } from '@/components/onboarding/v2/NotificationsConsentStep'
import { FirstMatchesStep } from '@/components/onboarding/v2/FirstMatchesStep'
import type { FullOnboardingState, OnboardingRole } from '@/components/onboarding/v2/types'

const TOTAL_STEPS = 6

const INITIAL_STATE: FullOnboardingState = {
  role: 'mentee',
  displayName: '',
  handle: '',
  linkedinUrl: '',
  headline: '',
  bio: '',
  topics: ['Product', 'Career change'],
  mentorPreferences: ['Has hired PMs', 'Fintech'],
  budget: 'free',
  goal: null,
  mentorOffer: {
    title: 'Your first portfolio review',
    isPaid: false,
    priceAed: 350,
    durationMinutes: 45,
  },
  reverseTopics: ['AI tools at work', 'Prompting'],
  reverseExchange: 'swap',
  affiliation: {
    orgId: '',
    orgName: '',
    orgShort: '',
    kind: 'student',
    programme: '',
    graduationYear: '2027',
    verificationEmail: '',
    verificationCode: '',
    inviteCode: '',
    verified: false,
    pendingReview: false,
    showOnOneLink: true,
    skipped: false,
  },
  notifications: {
    bookings: true,
    reminders: true,
    streakAtRisk: true,
    newPeople: false,
    whatsappPhone: '',
  },
  isOver18: true,
  dateOfBirth: '',
  guardianEmail: '',
  consented: true,
}

function OnboardingWizardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, isPending } = useSession()
  const { locale } = useI18n()
  const isAr = locale === 'ar'

  const [step, setStep] = useState<number>(1)
  const [state, setState] = useState<FullOnboardingState>(INITIAL_STATE)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // Hydrate pending sign-up context (handle, role, age gate) from URL & sessionStorage
  useEffect(() => {
    const paramRole = searchParams.get('role') as OnboardingRole | null
    const paramHandle = (searchParams.get('handle') || '')
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '')

    let stored: Partial<{
      handle: string
      role: OnboardingRole
      isOver18: boolean
      dateOfBirth: string
      guardianEmail: string
    }> = {}

    if (typeof window !== 'undefined') {
      try {
        const raw = sessionStorage.getItem('ms:pending-signup')
        if (raw) stored = JSON.parse(raw)
      } catch {
        // ignore storage errors
      }
    }

    const validRoles: OnboardingRole[] = ['mentor', 'mentee', 'both', 'reverse', 'org_admin']
    const resolvedRole =
      paramRole && validRoles.includes(paramRole)
        ? paramRole
        : stored.role && validRoles.includes(stored.role)
          ? stored.role
          : undefined

    setState((prev) => ({
      ...prev,
      role: resolvedRole || prev.role,
      handle: paramHandle || stored.handle || prev.handle,
      displayName: session?.user?.name || prev.displayName,
      isOver18: typeof stored.isOver18 === 'boolean' ? stored.isOver18 : prev.isOver18,
      dateOfBirth: stored.dateOfBirth || prev.dateOfBirth,
      guardianEmail: stored.guardianEmail || prev.guardianEmail,
    }))
  }, [searchParams, session?.user?.name])

  const stepLabels = isAr
    ? ['الدور', 'الملف الشخصي', 'هدفك أو عرضك', 'الجامعة', 'الإشعارات', 'الترشيحات الأولى']
    : ['Your role', 'Your profile', 'Your goal', 'Your university', 'Stay in the loop', 'First matches']

  const isWideStep =
    step === 3 && (state.role === 'mentee' || state.role === 'both')

  const handleFinish = async () => {
    setSaveError(null)

    if (!state.consented) {
      setSaveError(
        isAr
          ? 'يرجى الموافقة على إرشادات السلامة والخصوصية للمتابعة.'
          : 'Please accept the privacy and safety guidelines to continue.'
      )
      setStep(5)
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch('/api/onboarding/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: state.role,
          displayName: state.displayName || session?.user?.name || 'Member',
          handle: state.handle || undefined,
          headline: state.headline || undefined,
          bio: state.bio || undefined,
          topics: state.topics,
          mentorPreferences: state.mentorPreferences,
          budget: state.budget,
          reverseTopics: state.reverseTopics,
          reverseExchange: state.reverseExchange,
          goal: state.goal
            ? {
                outcome: state.goal.outcome,
                rawText: state.goal.rawText,
                targetDateIso: state.goal.targetDateIso,
                measure: state.goal.measure,
                privacy: state.goal.privacy,
                milestones: state.goal.milestones,
                category: 'career',
              }
            : undefined,
          mentorOffer:
            state.role === 'mentor' || state.role === 'both' ? state.mentorOffer : undefined,
          affiliation: state.affiliation.skipped ? undefined : state.affiliation,
          skipOrg: state.affiliation.skipped,
          notifications: state.notifications,
          dateOfBirth: !state.isOver18 ? state.dateOfBirth : undefined,
          guardianEmail: !state.isOver18 ? state.guardianEmail : undefined,
          consented: state.consented,
        }),
      })

      if (response.status === 401) {
        // User walked through onboarding before signing in — save progress and route to sign-up
        try {
          sessionStorage.setItem(
            'ms:pending-signup',
            JSON.stringify({
              handle: state.handle,
              role: state.role,
              isOver18: state.isOver18,
              dateOfBirth: state.dateOfBirth,
              guardianEmail: state.guardianEmail,
            })
          )
        } catch {}
        router.push('/sign-up?redirect=/onboarding')
        return
      }

      if (response.ok) {
        try {
          sessionStorage.removeItem('ms:pending-signup')
        } catch {}
        const target =
          state.role === 'org_admin'
            ? '/dashboard/counselor'
            : state.role === 'mentor'
              ? '/dashboard'
              : '/dashboard'
        router.push(target)
        router.refresh()
      } else {
        const err = await response.json().catch(() => null)
        setSaveError(
          err?.error ||
            (isAr ? 'تعذّر حفظ بيانات الإعداد. حاول مرة أخرى.' : 'Could not save setup. Please try again.')
        )
      }
    } catch {
      setSaveError(isAr ? 'حدث خطأ في الاتصال.' : 'Connection error. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleNext = () => {
    setSaveError(null)
    if (step === 1 && state.role === 'org_admin') {
      // Org admins skip the personal goal/offer step
      setStep(2)
      return
    }
    if (step === 2 && state.role === 'org_admin') {
      setStep(4)
      return
    }
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1)
    } else {
      handleFinish()
    }
  }

  const handleBack = () => {
    setSaveError(null)
    if (step === 4 && state.role === 'org_admin') {
      setStep(2)
      return
    }
    setStep((s) => Math.max(1, s - 1))
  }

  const handleSkip = () => {
    if (step === 4) {
      setState((prev) => ({ ...prev, affiliation: { ...prev.affiliation, skipped: true } }))
    }
    handleNext()
  }

  const nextCtaLabel = () => {
    if (step === TOTAL_STEPS) {
      return isAr ? 'الانتقال إلى لوحة التحكم' : 'Go to my dashboard'
    }
    if (step === 3 && (state.role === 'mentee' || state.role === 'both')) {
      return isAr ? 'حفظ الهدف والمتابعة' : 'Save goal and continue'
    }
    return isAr ? 'متابعة' : 'Continue'
  }

  if (isPending) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="size-7 animate-spin text-[#1a1550]" />
      </div>
    )
  }

  return (
    <>
      {/* Top Bar matching Screen 04 & Screen 03 */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#1a1550]/10 bg-white px-4 py-3.5 sm:px-8">
        <div className="flex items-center gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={handleBack}
              aria-label={isAr ? 'رجوع' : 'Back'}
              className="inline-flex size-9 items-center justify-center rounded-full bg-[#f3f3fa] text-[#1a1550] hover:bg-[#e7e7f3] transition-colors"
            >
              <ChevronLeft className="size-4 rtl:rotate-180" />
            </button>
          )}
          <AscentLogo height={24} href="/" />
        </div>

        {/* Segmented Progress Bar */}
        <div className="hidden md:flex flex-col gap-1.5 w-full max-w-[320px]">
          <div className="flex items-center justify-between font-mono text-[11px] text-[#524d7a]">
            <span>
              {isAr
                ? `الخطوة ${step} من ${TOTAL_STEPS} · ${stepLabels[step - 1]}`
                : `Step ${step} of ${TOTAL_STEPS} · ${stepLabels[step - 1]}`}
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1.5">
            {Array.from({ length: TOTAL_STEPS }, (_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-colors ${
                  i + 1 <= step ? 'bg-[#1a1550]' : 'bg-[#1a1550]/14'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {step > 1 && step < TOTAL_STEPS && (
            <button
              type="button"
              onClick={handleSkip}
              className="rounded-full px-3 py-1.5 text-[13px] font-semibold text-[#524d7a] hover:text-[#1a1550] hover:bg-[#f3f3fa]"
            >
              {isAr ? 'تخطي' : 'Skip'}
            </button>
          )}
          <LanguageToggle />
        </div>
      </header>

      {/* Mobile Progress Bar */}
      <div className="md:hidden px-4 pt-3 flex flex-col gap-1.5">
        <div className="flex items-center justify-between font-mono text-[11px] text-[#524d7a]">
          <span>
            {isAr
              ? `الخطوة ${step} من ${TOTAL_STEPS} · ${stepLabels[step - 1]}`
              : `Step ${step} of ${TOTAL_STEPS} · ${stepLabels[step - 1]}`}
          </span>
        </div>
        <div className="grid grid-cols-6 gap-1">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full ${
                i + 1 <= step ? 'bg-[#1a1550]' : 'bg-[#1a1550]/14'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Step Content */}
      <main className="flex-1 w-full mx-auto px-4 sm:px-6 pt-8 pb-28">
        <div className={`mx-auto ${isWideStep ? 'max-w-[1140px]' : 'max-w-[640px]'}`}>
          {saveError && (
            <div
              role="alert"
              className="mb-5 rounded-[14px] bg-[#fee2e2] px-4 py-3 text-[13px] text-[#991b1b]"
            >
              {saveError}
            </div>
          )}

          {step === 1 && (
            <RolePickerStep
              value={state.role}
              onChange={(role) => setState((prev) => ({ ...prev, role }))}
            />
          )}

          {step === 2 && (
            <ProfileImportStep
              displayName={state.displayName}
              handle={state.handle}
              linkedinUrl={state.linkedinUrl}
              headline={state.headline}
              bio={state.bio}
              topics={state.topics}
              onChange={(patch) => setState((prev) => ({ ...prev, ...patch }))}
            />
          )}

          {step === 3 && (
            <RoleSetupStep
              role={state.role}
              topics={state.topics}
              mentorPreferences={state.mentorPreferences}
              budget={state.budget}
              goal={state.goal}
              mentorOffer={state.mentorOffer}
              reverseTopics={state.reverseTopics}
              reverseExchange={state.reverseExchange}
              onChange={(patch) => setState((prev) => ({ ...prev, ...patch }))}
            />
          )}

          {step === 4 && (
            <UniversityAffiliationStep
              value={state.affiliation}
              displayName={state.displayName || session?.user?.name || ''}
              handle={state.handle}
              userRole={state.role}
              onChange={(affiliation) => setState((prev) => ({ ...prev, affiliation }))}
            />
          )}

          {step === 5 && (
            <NotificationsConsentStep
              notifications={state.notifications}
              isOver18={state.isOver18}
              dateOfBirth={state.dateOfBirth}
              guardianEmail={state.guardianEmail}
              consented={state.consented}
              onChange={(patch) => setState((prev) => ({ ...prev, ...patch }))}
            />
          )}

          {step === 6 && <FirstMatchesStep role={state.role} />}
        </div>
      </main>

      {/* Sticky Bottom Action Bar (Screen 03 & Screen 05) */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#1a1550]/10 bg-white/95 backdrop-blur px-4 py-3.5 sm:px-8">
        <div
          className={`mx-auto flex items-center justify-between gap-3 ${
            isWideStep ? 'max-w-[1140px]' : 'max-w-[640px]'
          }`}
        >
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={isSaving}
              className="rounded-full bg-[#f3f3fa] text-[#1a1550] min-h-[48px] px-5 text-[15px] font-semibold hover:bg-[#e7e7f3] transition-colors"
            >
              {isAr ? 'رجوع' : 'Back'}
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={handleNext}
            disabled={isSaving}
            className="flex-1 sm:flex-none sm:min-w-[220px] inline-flex items-center justify-center gap-2 rounded-full bg-[#1a1550] text-white min-h-[48px] px-7 text-[15px] font-semibold hover:bg-[#2a2470] transition-colors disabled:opacity-50"
          >
            {isSaving && <Loader2 className="size-4 animate-spin" />}
            <span>{nextCtaLabel()}</span>
          </button>
        </div>
      </div>
    </>
  )
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f3f3fa]">
          <Loader2 className="size-7 animate-spin text-[#1a1550]" />
        </div>
      }
    >
      <OnboardingWizardContent />
    </Suspense>
  )
}
