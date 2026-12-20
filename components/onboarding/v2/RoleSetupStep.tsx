'use client'

import { useState } from 'react'
import { Calendar, Loader2, Plus, Sparkles } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import type {
  MentorOfferDraft,
  OnboardingRole,
  SharpenedGoalDraft,
} from './types'

interface RoleSetupStepProps {
  role: OnboardingRole
  topics: string[]
  mentorPreferences: string[]
  budget: 'free' | 'low' | 'any'
  goal: SharpenedGoalDraft | null
  mentorOffer: MentorOfferDraft
  reverseTopics: string[]
  reverseExchange: 'swap' | 'paid' | 'free'
  onChange: (patch: {
    topics?: string[]
    mentorPreferences?: string[]
    budget?: 'free' | 'low' | 'any'
    goal?: SharpenedGoalDraft | null
    mentorOffer?: MentorOfferDraft
    reverseTopics?: string[]
    reverseExchange?: 'swap' | 'paid' | 'free'
  }) => void
}

const DEFAULT_MENTOR_TOPICS = ['Product', 'Hiring', 'Fundraising', 'Career change', 'AI tools']
const DEFAULT_MENTOR_PREFS = ['Has hired PMs', 'Fintech', 'Dunes alum', 'Arabic speaker']
const DEFAULT_REVERSE_TOPICS = ['AI tools at work', 'Prompting', 'Short-form video', 'Gen Z insight']

/**
 * Matches UI Screen 04 (Mentee onboarding + AI goal sharpener · web)
 * AND UI Screen 03 Step 3 (Mentor & Reverse Mentor role setup).
 */
export function RoleSetupStep({
  role,
  topics,
  mentorPreferences,
  budget,
  goal,
  mentorOffer,
  reverseTopics,
  reverseExchange,
  onChange,
}: RoleSetupStepProps) {
  const { locale } = useI18n()
  const isAr = locale === 'ar'

  const [rawGoal, setRawGoal] = useState(
    goal?.rawText ||
      "I'm a data analyst and I want to get into product somehow, maybe at a fintech, ideally before summer"
  )
  const [isSharpening, setIsSharpening] = useState(false)
  const [sharpenError, setSharpenError] = useState<string | null>(null)
  const [customTopic, setCustomTopic] = useState('')
  const [addingTopic, setAddingTopic] = useState(false)
  const [customPref, setCustomPref] = useState('')
  const [addingPref, setAddingPref] = useState(false)

  const handleSharpenWithAi = async () => {
    if (!rawGoal.trim()) {
      setSharpenError(isAr ? 'اكتب هدفك بكلماتك أولاً.' : 'Describe your goal first.')
      return
    }
    setIsSharpening(true)
    setSharpenError(null)
    try {
      const res = await fetch('/api/onboarding/sharpen-goal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawGoal,
          locale,
          mentorPreferences,
        }),
      })
      const json = await res.json()
      if (res.ok && json?.data) {
        onChange({
          goal: {
            rawText: rawGoal,
            outcome: json.data.outcome,
            targetDate: json.data.targetDate,
            targetDateIso: json.data.targetDateIso,
            measure: json.data.measure,
            milestones: json.data.milestones,
            privacy: goal?.privacy || 'public',
            source: json.data.source,
          },
        })
      } else {
        setSharpenError(json?.error || 'Could not sharpen goal right now.')
      }
    } catch {
      setSharpenError(isAr ? 'تعذّر الاتصال بالخدمة الآن.' : 'Could not sharpen right now.')
    } finally {
      setIsSharpening(false)
    }
  }

  const handleWriteMyself = () => {
    const d = new Date()
    d.setDate(d.getDate() + 60)
    const iso = d.toISOString().split('T')[0]
    onChange({
      goal: {
        rawText: rawGoal,
        outcome: rawGoal.trim() || 'Land a product manager role at a fintech',
        targetDate: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
        targetDateIso: iso,
        measure: 'I achieve my target outcome',
        milestones: [
          { id: 'm-1', title: 'Define first concrete deliverable', targetDate: iso, whenLabel: 'WEEK 2', keep: true },
          { id: 'm-2', title: 'Review draft with my mentor', targetDate: iso, whenLabel: 'WEEK 4', keep: true },
          { id: 'm-3', title: 'Complete final milestone check', targetDate: iso, whenLabel: 'WEEK 8', keep: true },
        ],
        privacy: 'public',
        source: 'manual',
      },
    })
  }

  const toggleItem = (list: string[], item: string) =>
    list.includes(item) ? list.filter((x) => x !== item) : [...list, item]

  // 1) Mentee (and Both — goal section) matching Screen 04 two-column AI Goal Sharpener!
  const renderMenteeSharpener = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* Left column: In your words + The mentor you want */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h1 className="text-[32px] sm:text-[42px] leading-[36px] sm:leading-[44px] font-semibold tracking-[-0.025em] text-[#1a1550]">
            {isAr ? 'ما الذي تريد إنجازه؟' : 'What do you want to get done?'}
          </h1>
          <p className="text-[16px] leading-[24px] text-[#524d7a]">
            {isAr
              ? 'اكتبه بأسلوبك العفوي. يحوّله mentorshape AI إلى هدف واضح يساعدك المرشد في تحقيقه.'
              : 'Say it however it comes out. mentorshape AI turns it into a goal a mentor can help you hit.'}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="raw-goal" className="text-[13px] font-semibold text-[#1a1550]">
            {isAr ? 'بكلماتك' : 'In your words'}
          </label>
          <textarea
            id="raw-goal"
            rows={4}
            value={rawGoal}
            onChange={(e) => setRawGoal(e.target.value)}
            className="w-full rounded-[14px] bg-white p-4 text-[16px] leading-[24px] text-[#1a1550] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.22)] focus:shadow-[inset_0_0_0_2px_#1a1550] outline-none resize-y"
          />
          {sharpenError && <p className="text-[13px] text-[#b91c1c]">{sharpenError}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSharpenWithAi}
            disabled={isSharpening}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1a1550] text-white min-h-[46px] px-5 text-[15px] font-semibold hover:bg-[#2a2470] transition-colors disabled:opacity-50"
          >
            {isSharpening ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            <span>
              {goal
                ? isAr
                  ? 'صقل مجدداً بالذكاء الاصطناعي'
                  : 'Sharpen again'
                : isAr
                  ? 'صقل الهدف بالذكاء الاصطناعي'
                  : 'Sharpen with AI'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleWriteMyself}
            className="inline-flex items-center justify-center rounded-full min-h-[46px] px-4 text-[14px] font-semibold text-[#1a1550] hover:bg-[#e7e7f3] transition-colors"
          >
            {isAr ? 'أكتبه بنفسي' : 'Write it myself'}
          </button>
        </div>

        {/* The mentor you want */}
        <div className="rounded-[20px] bg-white p-4 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.1)] flex flex-col gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#524d7a] font-semibold">
            {isAr ? 'المرشد الذي تبحث عنه' : 'The mentor you want'}
          </span>
          <div className="flex flex-wrap gap-2">
            {Array.from(new Set([...DEFAULT_MENTOR_PREFS, ...mentorPreferences])).map((pref) => {
              const active = mentorPreferences.includes(pref)
              return (
                <button
                  key={pref}
                  type="button"
                  onClick={() => onChange({ mentorPreferences: toggleItem(mentorPreferences, pref) })}
                  className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#1a1550] text-white'
                      : 'bg-[#f3f3fa] text-[#1a1550] hover:bg-[#e7e7f3]'
                  }`}
                >
                  {pref}
                </button>
              )
            })}
            {addingPref ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (customPref.trim()) {
                    onChange({
                      mentorPreferences: Array.from(
                        new Set([...mentorPreferences, customPref.trim()])
                      ),
                    })
                  }
                  setCustomPref('')
                  setAddingPref(false)
                }}
                className="inline-flex items-center gap-1"
              >
                <input
                  type="text"
                  value={customPref}
                  onChange={(e) => setCustomPref(e.target.value)}
                  autoFocus
                  placeholder="Add trait..."
                  className="w-28 rounded-full border border-[#1a1550]/30 bg-white px-3 py-1 text-[13px] outline-none"
                />
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingPref(true)}
                className="inline-flex items-center gap-1 rounded-full bg-[#f3f3fa] px-3 py-1.5 text-[13px] font-semibold text-[#1a1550] hover:bg-[#e7e7f3]"
              >
                <Plus className="size-3.5" />
                {isAr ? 'إضافة' : 'Add'}
              </button>
            )}
          </div>
        </div>

        {/* Budget segmented control (Screen 03) */}
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#524d7a] font-semibold">
            {isAr ? 'الميزانية' : 'Budget'}
          </span>
          <div className="grid grid-cols-3 rounded-full bg-white p-1 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.12)]">
            {(
              [
                { value: 'free', label: isAr ? 'مجاني فقط' : 'Free only' },
                { value: 'low', label: isAr ? 'حتى 300 درهم' : 'Up to AED 300' },
                { value: 'any', label: isAr ? 'أي سعر' : 'Any' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ budget: opt.value })}
                className={`rounded-full py-2 px-2 text-[13px] font-semibold transition-colors ${
                  budget === opt.value
                    ? 'bg-[#1a1550] text-white'
                    : 'text-[#524d7a] hover:text-[#1a1550]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right column: Blush AI sharpened goal card (Screen 04) */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        {!goal ? (
          <div className="min-h-[380px] rounded-[24px] bg-[#e9e9f5] grid place-items-center text-center p-8 text-[#524d7a] text-[15px] leading-[22px]">
            <div className="max-w-sm flex flex-col items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[#ffdce3] text-[#1a1550]">
                <Sparkles className="size-6" />
              </span>
              <p>
                {isAr
                  ? 'سيظهر هدفك المصقول هنا: نتيجة واضحة، تاريخ، معيار نجاح، والمراحل على الطريق.'
                  : "Your sharpened goal appears here: an outcome, a date, how you'll know, and the milestones on the way."}
              </p>
            </div>
          </div>
        ) : (
          <>
            <article className="rounded-[24px] bg-[#ffdce3] p-6 text-[#1a1550] flex flex-col gap-4">
              <span className="self-start inline-flex items-center gap-1.5 rounded-full bg-[#1a1550] text-white px-3 py-1 text-[11px] font-mono uppercase tracking-wider">
                <Sparkles className="size-3" />
                {isAr
                  ? 'مقترح من mentorshape AI · يمكنك تعديل أي شيء'
                  : 'Suggested by mentorshape AI · edit anything'}
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label htmlFor="goal-outcome" className="text-[12px] font-semibold">
                    {isAr ? 'الهدف' : 'Goal'}
                  </label>
                  <input
                    id="goal-outcome"
                    type="text"
                    value={goal.outcome}
                    onChange={(e) => onChange({ goal: { ...goal, outcome: e.target.value } })}
                    className="w-full rounded-[12px] bg-white px-3.5 min-h-[44px] text-[15px] font-medium text-[#1a1550] border border-[#1a1550]/15 outline-none focus:border-[#1a1550]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="goal-by" className="text-[12px] font-semibold">
                    {isAr ? 'بحلول' : 'By'}
                  </label>
                  <div className="flex items-center gap-2 rounded-[12px] bg-white px-3 min-h-[44px] border border-[#1a1550]/15 focus-within:border-[#1a1550]">
                    <Calendar className="size-4 text-[#7f7ca8] shrink-0" />
                    <input
                      id="goal-by"
                      type="text"
                      value={goal.targetDate}
                      onChange={(e) => onChange({ goal: { ...goal, targetDate: e.target.value } })}
                      className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[14px] text-[#1a1550]"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="goal-measure" className="text-[12px] font-semibold">
                    {isAr ? 'سأعرف أنه تحقق عندما' : "I'll know it's done when"}
                  </label>
                  <input
                    id="goal-measure"
                    type="text"
                    value={goal.measure}
                    onChange={(e) => onChange({ goal: { ...goal, measure: e.target.value } })}
                    className="w-full rounded-[12px] bg-white px-3.5 min-h-[44px] text-[14px] text-[#1a1550] border border-[#1a1550]/15 outline-none focus:border-[#1a1550]"
                  />
                </div>
              </div>

              <span className="font-mono text-[11px] uppercase tracking-[0.08em] font-semibold pt-1">
                {isAr ? 'المراحل' : 'Milestones'}
              </span>

              <ul className="flex flex-col gap-2 list-none m-0 p-0">
                {goal.milestones.map((m, idx) => (
                  <li
                    key={m.id}
                    className="flex items-center gap-2.5 rounded-[12px] bg-white/65 px-3 py-2.5"
                  >
                    <input
                      type="checkbox"
                      checked={m.keep}
                      onChange={(e) => {
                        const updated = goal.milestones.map((item, i) =>
                          i === idx ? { ...item, keep: e.target.checked } : item
                        )
                        onChange({ goal: { ...goal, milestones: updated } })
                      }}
                      aria-label="Keep this milestone"
                      className="size-4 shrink-0 accent-[#1a1550]"
                    />
                    <input
                      type="text"
                      value={m.title}
                      onChange={(e) => {
                        const updated = goal.milestones.map((item, i) =>
                          i === idx ? { ...item, title: e.target.value } : item
                        )
                        onChange({ goal: { ...goal, milestones: updated } })
                      }}
                      className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[14px] leading-[20px] text-[#1a1550]"
                    />
                    <span className="font-mono text-[11px] text-[#524d7a] shrink-0">
                      {m.whenLabel}
                    </span>
                  </li>
                ))}
              </ul>
            </article>

            {/* Goal privacy card (Screen 04) */}
            <div className="rounded-[20px] bg-white p-4 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.1)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <strong className="text-[15px] font-semibold text-[#1a1550]">
                  {isAr ? 'من يمكنه رؤية هذا الهدف؟' : 'Who can see this goal?'}
                </strong>
                <span className="text-[13px] text-[#524d7a]">
                  {isAr
                    ? 'الأهداف العامة تظهر على رابط OneLink الخاص بك ليعرض المرشدون المساعدة.'
                    : 'Public goals show on your OneLink so mentors can offer to help.'}
                </span>
              </div>
              <div className="inline-flex rounded-full bg-[#f3f3fa] p-1 shrink-0">
                {(
                  [
                    { value: 'public', label: isAr ? 'عام' : 'Public' },
                    { value: 'mentors', label: isAr ? 'مرشديّ' : 'My mentors' },
                    { value: 'private', label: isAr ? 'أنا فقط' : 'Only me' },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => onChange({ goal: { ...goal, privacy: p.value } })}
                    className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                      goal.privacy === p.value
                        ? 'bg-[#1a1550] text-white'
                        : 'text-[#524d7a] hover:text-[#1a1550]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )

  // 2) Mentor Setup (Screen 03 Step 3)
  const renderMentorSetup = () => (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] sm:text-[40px] leading-[36px] sm:leading-[44px] font-semibold tracking-[-0.025em] text-[#1a1550]">
          {isAr ? 'في ماذا يمكنك المساعدة؟' : 'What do you help with?'}
        </h1>
        <p className="text-[15px] leading-[22px] text-[#524d7a]">
          {isAr
            ? 'اختر موضوعاتك وأنشئ عرضك الأول ليتمكن المتعلمون من الحجز معك فوراً.'
            : 'Pick your topics and set your first offer so learners know how to book you.'}
        </p>
      </div>

      <div className="flex flex-col gap-2.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#524d7a] font-semibold">
          {isAr ? 'الموضوعات التي تساعد فيها' : 'Topics you help with'}
        </span>
        <div className="flex flex-wrap gap-2">
          {Array.from(new Set([...DEFAULT_MENTOR_TOPICS, ...topics])).map((topic) => {
            const active = topics.includes(topic)
            return (
              <button
                key={topic}
                type="button"
                onClick={() => onChange({ topics: toggleItem(topics, topic) })}
                className={`rounded-full px-4 py-2 text-[14px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#1a1550] text-white'
                    : 'bg-white text-[#1a1550] shadow-[inset_0_0_0_1px_rgba(26,21,80,0.16)] hover:bg-[#e7e7f3]'
                }`}
              >
                {topic}
              </button>
            )
          })}
          {addingTopic ? (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (customTopic.trim()) {
                  onChange({ topics: Array.from(new Set([...topics, customTopic.trim()])) })
                }
                setCustomTopic('')
                setAddingTopic(false)
              }}
            >
              <input
                type="text"
                autoFocus
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Topic..."
                className="w-32 rounded-full border border-[#1a1550]/30 bg-white px-3.5 py-2 text-[14px] outline-none"
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingTopic(true)}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-2 text-[14px] font-semibold text-[#1a1550] shadow-[inset_0_0_0_1px_rgba(26,21,80,0.16)] hover:bg-[#e7e7f3]"
            >
              <Plus className="size-3.5" />
              {isAr ? 'إضافة' : 'Add'}
            </button>
          )}
        </div>
      </div>

      {/* First offer card */}
      <div className="rounded-[20px] bg-white p-5 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.12)] flex flex-col gap-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#524d7a] font-semibold">
          {isAr ? 'عرضك الأول' : 'Your first offer'}
        </span>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="offer-title" className="text-[13px] font-semibold text-[#1a1550]">
            {isAr ? 'عنوان الجلسة' : 'Session title'}
          </label>
          <input
            id="offer-title"
            type="text"
            value={mentorOffer.title}
            onChange={(e) => onChange({ mentorOffer: { ...mentorOffer, title: e.target.value } })}
            placeholder="Your first portfolio review"
            className="w-full rounded-[12px] bg-[#f3f3fa] px-3.5 min-h-[46px] text-[15px] text-[#1a1550] border border-[#1a1550]/14 outline-none focus:border-[#1a1550]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Free / Paid toggle */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-[#1a1550]">
              {isAr ? 'التسعير' : 'Pricing'}
            </span>
            <div className="grid grid-cols-2 rounded-full bg-[#f3f3fa] p-1">
              {[
                { paid: false, label: isAr ? 'مجاني' : 'Free' },
                { paid: true, label: isAr ? 'مدفوع' : 'Paid' },
              ].map((o) => (
                <button
                  key={String(o.paid)}
                  type="button"
                  onClick={() =>
                    onChange({ mentorOffer: { ...mentorOffer, isPaid: o.paid } })
                  }
                  className={`rounded-full py-2 text-[13px] font-semibold transition-colors ${
                    mentorOffer.isPaid === o.paid
                      ? 'bg-[#1a1550] text-white'
                      : 'text-[#524d7a] hover:text-[#1a1550]'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-[#1a1550]">
              {isAr ? 'مدة الجلسة' : 'Session length'}
            </span>
            <div className="grid grid-cols-3 rounded-full bg-[#f3f3fa] p-1">
              {([30, 45, 60] as const).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() =>
                    onChange({ mentorOffer: { ...mentorOffer, durationMinutes: mins } })
                  }
                  className={`rounded-full py-2 font-mono text-[13px] font-medium transition-colors ${
                    mentorOffer.durationMinutes === mins
                      ? 'bg-[#1a1550] text-white'
                      : 'text-[#524d7a] hover:text-[#1a1550]'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>
        </div>

        {mentorOffer.isPaid && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="offer-price" className="text-[13px] font-semibold text-[#1a1550]">
              {isAr
                ? `سعر جلسة ${mentorOffer.durationMinutes} دقيقة`
                : `${mentorOffer.durationMinutes} min session price`}
            </label>
            <div
              dir="ltr"
              className="flex items-center gap-2 rounded-[12px] bg-[#f3f3fa] px-3.5 min-h-[48px] border border-[#1a1550]/16 focus-within:border-[#1a1550]"
            >
              <span className="font-mono text-[13px] font-semibold text-[#524d7a]">AED</span>
              <input
                id="offer-price"
                type="number"
                min={0}
                step={25}
                value={mentorOffer.priceAed}
                onChange={(e) =>
                  onChange({
                    mentorOffer: {
                      ...mentorOffer,
                      priceAed: Math.max(0, Number(e.target.value) || 0),
                    },
                  })
                }
                className="flex-1 bg-transparent border-0 outline-none font-mono text-[16px] font-medium text-[#1a1550]"
              />
            </div>
            <p className="text-[12px] leading-[18px] text-[#524d7a]">
              {isAr
                ? 'سترى رسوم المنصة قبل النشر. يتم إعداد التحويلات البنكية عند أول حجز.'
                : 'You see the platform fee before you publish. Payouts are set up when your first booking comes in.'}
            </p>
          </div>
        )}
      </div>
    </div>
  )

  // 3) Reverse Mentor Setup (Screen 03 Step 3)
  const renderReverseSetup = () => (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] sm:text-[40px] leading-[36px] sm:leading-[44px] font-semibold tracking-[-0.025em] text-[#1a1550]">
          {isAr ? 'ما الذي يمكنك تعليمه؟' : 'What can you teach?'}
        </h1>
        <p className="text-[15px] leading-[22px] text-[#524d7a]">
          {isAr
            ? 'ساعد القادة وأصحاب الخبرة في الأدوات الحديثة، واحصل مقابل ذلك على إرشاد مهني أو أجر.'
            : 'Help experienced leaders master modern tools, in exchange for career mentorship or payment.'}
        </p>
      </div>

      <div className="flex flex-col gap-2.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#524d7a] font-semibold">
          {isAr ? 'ما يمكنك تعليمه للأكثر خبرة' : 'What you can teach upward'}
        </span>
        <div className="flex flex-wrap gap-2">
          {Array.from(new Set([...DEFAULT_REVERSE_TOPICS, ...reverseTopics])).map((item) => {
            const active = reverseTopics.includes(item)
            return (
              <button
                key={item}
                type="button"
                onClick={() => onChange({ reverseTopics: toggleItem(reverseTopics, item) })}
                className={`rounded-full px-4 py-2 text-[14px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#1a1550] text-white'
                    : 'bg-white text-[#1a1550] shadow-[inset_0_0_0_1px_rgba(26,21,80,0.16)] hover:bg-[#e7e7f3]'
                }`}
              >
                {item}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#524d7a] font-semibold">
          {isAr ? 'ما الذي تريده في المقابل' : 'What you want back'}
        </span>
        <div className="grid grid-cols-3 rounded-full bg-white p-1 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.14)]">
          {(
            [
              { value: 'swap', label: isAr ? 'تبادل إرشادي' : 'Mentoring swap' },
              { value: 'paid', label: isAr ? 'مدفوع' : 'Paid' },
              { value: 'free', label: isAr ? 'مجاني' : 'Free' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange({ reverseExchange: opt.value })}
              className={`rounded-full py-2.5 px-2 text-[13px] font-semibold transition-colors ${
                reverseExchange === opt.value
                  ? 'bg-[#1a1550] text-white'
                  : 'text-[#524d7a] hover:text-[#1a1550]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  if (role === 'mentee') return renderMenteeSharpener()
  if (role === 'mentor') return renderMentorSetup()
  if (role === 'reverse') return renderReverseSetup()

  // For "both", show both the Mentor offer setup AND the Mentee AI Goal Sharpener cleanly
  return (
    <div className="flex flex-col gap-10">
      {renderMenteeSharpener()}
      <div className="border-t border-[#1a1550]/12 pt-8">{renderMentorSetup()}</div>
    </div>
  )
}
