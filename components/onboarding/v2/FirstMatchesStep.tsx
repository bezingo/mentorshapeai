'use client'

import { useEffect, useState } from 'react'
import { ChevronRight, Check, Loader2 } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import type { OnboardingRole } from './types'

interface MatchCard {
  id: string
  name: string
  handle?: string
  tone: 'sky' | 'lime'
  line: string
  why: string
  isSample?: boolean
}

interface FirstMatchesStepProps {
  role: OnboardingRole
}

/**
 * Matches UI Screen 03 Step 5:
 * - Mentee: "3 people who've done it"
 * - Mentor / Both / Reverse: "3 people you could help"
 */
export function FirstMatchesStep({ role }: FirstMatchesStepProps) {
  const { locale } = useI18n()
  const isAr = locale === 'ar'
  const menteeLike = role === 'mentee'

  const [matches, setMatches] = useState<MatchCard[]>([])
  const [loading, setLoading] = useState(true)
  const [savedIds, setSavedIds] = useState<string[]>([])

  useEffect(() => {
    let active = true
    setLoading(true)
    fetch(`/api/onboarding/matches?role=${encodeURIComponent(role)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && Array.isArray(json?.data)) {
          setMatches(json.data)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [role])

  const toggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const hasSamples = matches.some((m) => m.isSample)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] sm:text-[40px] leading-[36px] sm:leading-[44px] font-semibold tracking-[-0.025em] text-[#1a1550]">
          {menteeLike
            ? isAr
              ? '3 أشخاص خاضوا التجربة قبلك'
              : "3 people who've done it"
            : isAr
              ? '3 أشخاص يمكنك مساعدتهم'
              : '3 people you could help'}
        </h1>
        <p className="text-[15px] leading-[22px] text-[#524d7a]">
          {menteeLike
            ? isAr
              ? 'احفظ من يثير اهتمامك الآن، ويمكنك حجز جلسة تعارف من لوحتك.'
              : 'Shortlist anyone who stands out. You can send a request right from your dashboard.'
            : isAr
              ? 'متعلّمون نشروا أهدافاً تتقاطع مع خبرتك. يمكنك عرض المساعدة من لوحتك.'
              : 'Learners with goals in your topics. You can offer to help right from your dashboard.'}
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="size-6 animate-spin text-[#1a1550]" />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {matches.map((m) => {
            const isSaved = savedIds.includes(m.id)
            const initials = m.name
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()
            return (
              <article
                key={m.id}
                className="rounded-[18px] bg-white p-4 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.12)] flex items-center gap-3.5"
              >
                <span
                  className={`flex size-12 shrink-0 items-center justify-center rounded-full font-semibold text-[15px] text-[#1a1550] ${
                    m.tone === 'sky' ? 'bg-[#9dc4ff]' : 'bg-[#e2f79e]'
                  }`}
                >
                  {initials}
                </span>
                <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                  <strong className="text-[15px] leading-[20px] font-semibold text-[#1a1550] truncate">
                    {m.name}
                  </strong>
                  <span className="text-[13px] leading-[18px] text-[#524d7a] truncate">
                    {m.line}
                  </span>
                  <span className="font-mono text-[11px] font-medium uppercase tracking-wide text-[#b3320b] mt-0.5">
                    {m.why}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSave(m.id)}
                  aria-label={isSaved ? `Saved ${m.name}` : `Save ${m.name}`}
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                    isSaved
                      ? 'bg-[#e2f79e] text-[#1a1550]'
                      : 'bg-white text-[#1a1550] shadow-[inset_0_0_0_1px_rgba(26,21,80,0.18)] hover:bg-[#f3f3fa]'
                  }`}
                >
                  {isSaved ? (
                    <Check className="size-4" />
                  ) : (
                    <ChevronRight className="size-4 rtl:rotate-180" />
                  )}
                </button>
              </article>
            )
          })}
        </div>
      )}

      {hasSamples && (
        <p className="text-[12px] leading-[18px] text-[#7f7ca8]">
          {isAr
            ? 'تظهر أمثلة توضيحية هنا ريثما ينضم المزيد من المرشدين والطلاب في دفعتك.'
            : 'Showing illustrative sample matches until more mentors and learners join your cohort.'}
        </p>
      )}
    </div>
  )
}
