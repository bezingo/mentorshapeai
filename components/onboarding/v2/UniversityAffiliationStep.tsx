'use client'

import { useState } from 'react'
import { Check, Search, Upload, ShieldCheck, Clock, KeyRound } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import type { AffiliationDraft } from './types'

interface UniversityAffiliationStepProps {
  value: AffiliationDraft
  displayName: string
  handle: string
  userRole: string
  onChange: (next: AffiliationDraft) => void
}

const KNOWN_ORGS = [
  {
    id: 'du',
    short: 'DU',
    name: 'Dunes University',
    sub: 'Dubai · 1,284 on mentorshape · verified org',
    verifiedOrg: true,
  },
  {
    id: 'dbs',
    short: 'DB',
    name: 'Dunes Business School',
    sub: 'Part of Dunes University',
    verifiedOrg: true,
  },
  {
    id: 'dc',
    short: 'DC',
    name: 'Dunes College of Art',
    sub: 'Sharjah · not on mentorshape yet',
    verifiedOrg: false,
  },
]

/**
 * Matches UI Screen 05: "Claim student / alumni · mobile" (Flows 166–167).
 * Four mini-stages: Pick university -> Role & programme -> Verify email / doc -> OneLink badge preview.
 */
export function UniversityAffiliationStep({
  value,
  displayName,
  handle,
  userRole,
  onChange,
}: UniversityAffiliationStepProps) {
  const { locale } = useI18n()
  const isAr = locale === 'ar'

  const [subStep, setSubStep] = useState<1 | 2 | 3 | 4>(value.orgName ? 2 : 1)
  const [query, setQuery] = useState(value.orgName || '')
  const [showInviteCode, setShowInviteCode] = useState(false)
  const [codeDigits, setCodeDigits] = useState<string[]>(['', '', '', '', '', ''])
  const [uploadedDocName, setUploadedDocName] = useState<string | null>(null)

  const isStudent = value.kind === 'student'

  const filteredOrgs = KNOWN_ORGS.filter(
    (o) =>
      !query.trim() ||
      o.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      o.sub.toLowerCase().includes(query.trim().toLowerCase())
  )

  const handleDigitChange = (idx: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1)
    const next = [...codeDigits]
    next[idx] = digit
    setCodeDigits(next)
    onChange({
      ...value,
      verificationCode: next.join(''),
      verified: next.every((d) => d.length === 1),
    })
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Mini-step indicator */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[12px] uppercase tracking-wider text-[#524d7a] font-semibold">
          {isAr ? 'الانتماء الجامعي (اختياري)' : 'Add your university · optional'}
        </span>
        <span className="font-mono text-[12px] text-[#524d7a]">{subStep} / 4</span>
      </div>

      {/* Mini progress bar */}
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setSubStep(n as 1 | 2 | 3 | 4)}
            aria-label={`University step ${n}`}
            className={`h-1.5 rounded-full transition-colors ${
              n <= subStep ? 'bg-[#1a1550]' : 'bg-[#1a1550]/14'
            }`}
          />
        ))}
      </div>

      {/* Stage 1: Where did you study? */}
      {subStep === 1 && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[32px] leading-[36px] font-semibold tracking-[-0.02em] text-[#1a1550]">
              {isAr ? 'أين درست أو تعمل؟' : 'Where did you study?'}
            </h1>
            <p className="text-[15px] leading-[22px] text-[#524d7a]">
              {isAr
                ? 'تظهر جامعتك على رابط OneLink الخاص بك، ويجدك طلابها وخريجوها أولاً.'
                : 'Your university shows on your OneLink, and its students and alumni will find you first.'}
            </p>
          </div>

          <div className="flex items-center gap-2.5 rounded-[12px] bg-white px-3.5 min-h-[48px] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.16)] focus-within:shadow-[inset_0_0_0_2px_#1a1550]">
            <Search className="size-4 text-[#7f7ca8] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isAr ? 'ابحث باسم الجامعة...' : 'Search university or school...'}
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[15px] text-[#1a1550] placeholder:text-[#7f7ca8]"
            />
          </div>

          <div className="flex flex-col gap-2.5">
            {filteredOrgs.map((org) => {
              const picked = value.orgId === org.id
              return (
                <button
                  key={org.id}
                  type="button"
                  onClick={() => {
                    onChange({
                      ...value,
                      orgId: org.id,
                      orgName: org.name,
                      orgShort: org.short,
                      skipped: false,
                    })
                    setSubStep(2)
                  }}
                  style={{
                    boxShadow: picked
                      ? 'inset 0 0 0 2px #1a1550'
                      : 'inset 0 0 0 1px rgba(26, 21, 80, 0.14)',
                  }}
                  className="flex items-center gap-3 rounded-[14px] bg-white p-3.5 text-start hover:bg-[#fafafe] transition-colors"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-[#1a1550] text-white font-bold text-[12px]">
                    {org.short}
                  </span>
                  <span className="flex flex-col min-w-0">
                    <strong className="text-[15px] font-semibold text-[#1a1550]">{org.name}</strong>
                    <span className="text-[13px] text-[#524d7a]">{org.sub}</span>
                  </span>
                </button>
              )
            })}

            {query.trim() && filteredOrgs.length === 0 && (
              <button
                type="button"
                onClick={() => {
                  const short = query
                    .trim()
                    .split(/\s+/)
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()
                  onChange({
                    ...value,
                    orgId: 'custom',
                    orgName: query.trim(),
                    orgShort: short || 'UN',
                    skipped: false,
                  })
                  setSubStep(2)
                }}
                className="flex items-center gap-3 rounded-[14px] bg-white p-3.5 text-start shadow-[inset_0_0_0_1.5px_#1a1550]"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-[#1a1550] text-white font-bold text-[12px]">
                  +
                </span>
                <span className="flex flex-col">
                  <strong className="text-[15px] font-semibold text-[#1a1550]">
                    {isAr ? `إضافة «${query.trim()}»` : `Add "${query.trim()}"`}
                  </strong>
                  <span className="text-[13px] text-[#524d7a]">
                    {isAr
                      ? 'يظهر بدون علامة التوثيق حتى تنضم الجامعة.'
                      : 'Shows without a verified tick until the university joins.'}
                  </span>
                </span>
              </button>
            )}
          </div>

          <p className="text-[13px] leading-[18px] text-[#524d7a]">
            {isAr
              ? 'ليست مدرجة؟ يمكنك إضافتها وستظهر بدون علامة التوثيق حتى تنضم الجامعة.'
              : 'Not listed? You can still add it; it shows without a verified tick until the university joins.'}
          </p>

          {/* Optional org invite code */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowInviteCode((s) => !s)}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1a1550] underline underline-offset-4"
            >
              <KeyRound className="size-3.5" />
              {isAr ? 'لديك رمز دعوة من جامعتك أو مدرستك؟' : 'Have an invite code from your campus?'}
            </button>

            {showInviteCode && (
              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={value.inviteCode}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      inviteCode: e.target.value.toUpperCase(),
                      skipped: false,
                    })
                  }
                  placeholder="DUNES-2026"
                  className="flex-1 rounded-[12px] bg-white px-3.5 min-h-[44px] font-mono text-[14px] uppercase text-[#1a1550] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.18)] outline-none focus:shadow-[inset_0_0_0_2px_#1a1550]"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stage 2: Student / Alumni / Staff + Programme + Year */}
      {subStep === 2 && (
        <div className="flex flex-col gap-4">
          <h1 className="text-[32px] leading-[36px] font-semibold tracking-[-0.02em] text-[#1a1550]">
            {isAr
              ? `أنت في ${value.orgName || 'جامعتك'}…`
              : `You're a ${value.orgName ? value.orgName.split(' ')[0] : 'university'}…`}
          </h1>

          <div className="grid grid-cols-3 rounded-full bg-white p-1 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.14)]">
            {(
              [
                { v: 'student', label: isAr ? 'طالب' : 'Student' },
                { v: 'alumni', label: isAr ? 'خريج' : 'Alumni' },
                { v: 'staff', label: isAr ? 'طاقم' : 'Staff' },
              ] as const
            ).map((r) => (
              <button
                key={r.v}
                type="button"
                onClick={() => onChange({ ...value, kind: r.v })}
                className={`rounded-full py-2.5 text-[14px] font-semibold transition-colors ${
                  value.kind === r.v
                    ? 'bg-[#1a1550] text-white'
                    : 'text-[#524d7a] hover:text-[#1a1550]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="aff-prog" className="text-[13px] font-semibold text-[#1a1550]">
                {isAr ? 'التخصص أو البرنامج' : 'Programme'}
              </label>
              <input
                id="aff-prog"
                type="text"
                value={value.programme}
                onChange={(e) => onChange({ ...value, programme: e.target.value })}
                placeholder="Computer Engineering"
                className="w-full rounded-[12px] bg-white px-3.5 min-h-[46px] text-[15px] text-[#1a1550] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.16)] focus:shadow-[inset_0_0_0_2px_#1a1550] outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="aff-year" className="text-[13px] font-semibold text-[#1a1550]">
                {isStudent
                  ? isAr
                    ? 'سنة التخرج المتوقعة'
                    : 'Expected graduation'
                  : isAr
                    ? 'سنة التخرج'
                    : 'Year you graduated'}
              </label>
              <input
                id="aff-year"
                type="text"
                dir="ltr"
                value={value.graduationYear}
                onChange={(e) => onChange({ ...value, graduationYear: e.target.value.slice(0, 4) })}
                placeholder={isStudent ? '2027' : '2018'}
                className="w-full rounded-[12px] bg-white px-3.5 min-h-[46px] font-mono text-[15px] text-[#1a1550] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.16)] focus:shadow-[inset_0_0_0_2px_#1a1550] outline-none"
              />
            </div>
          </div>

          <p className="text-[13px] leading-[18px] text-[#524d7a]">
            {isStudent
              ? isAr
                ? 'يُربط الطلاب بخريجي جامعتهم أولاً ويمكنهم الانضمام لبرامج الجامعة مجاناً.'
                : 'Students are matched with alumni from their university first and can join university programmes for free.'
              : isAr
                ? 'يظهر الخريجون أولاً لطلاب جامعتهم ويمكنهم المشاركة كمرشدين في البرامج.'
                : 'Alumni appear first to students from their university and can join programmes as mentors.'}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSubStep(1)}
              className="rounded-full bg-white px-4 py-2.5 text-[14px] font-semibold text-[#1a1550] shadow-[inset_0_0_0_1px_rgba(26,21,80,0.16)]"
            >
              {isAr ? 'تغيير الجامعة' : 'Change university'}
            </button>
            <button
              type="button"
              onClick={() => setSubStep(3)}
              className="rounded-full bg-[#1a1550] px-5 py-2.5 text-[14px] font-semibold text-white"
            >
              {isAr ? 'التالي: التوثيق' : 'Next: Verify'}
            </button>
          </div>
        </div>
      )}

      {/* Stage 3: Verify it's you */}
      {subStep === 3 && (
        <div className="flex flex-col gap-4">
          <h1 className="text-[32px] leading-[36px] font-semibold tracking-[-0.02em] text-[#1a1550]">
            {isAr ? 'أكّد هويتك الجامعية' : "Verify it's you"}
          </h1>

          {isStudent ? (
            <>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="uni-email" className="text-[13px] font-semibold text-[#1a1550]">
                  {isAr ? 'البريد الجامعي' : 'University email'}
                </label>
                <input
                  id="uni-email"
                  type="email"
                  dir="ltr"
                  value={value.verificationEmail}
                  onChange={(e) => onChange({ ...value, verificationEmail: e.target.value })}
                  placeholder="name@dunes.ac.ae"
                  className="w-full rounded-[12px] bg-white px-3.5 min-h-[48px] text-[15px] text-[#1a1550] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.16)] focus:shadow-[inset_0_0_0_2px_#1a1550] outline-none"
                />
                <span className="text-[12px] text-[#524d7a]">
                  {isAr
                    ? 'سنرسل رمزاً من 6 أرقام صالحاً لمدة 10 دقائق.'
                    : 'Enter the 6-digit code sent to your university email (expires in 10 minutes).'}
                </span>
              </div>

              <div dir="ltr" className="grid grid-cols-6 gap-2">
                {codeDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    aria-label={`Verification digit ${idx + 1}`}
                    className="h-14 rounded-[10px] bg-white text-center font-mono text-[22px] font-medium text-[#1a1550] shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.22)] focus:shadow-[inset_0_0_0_2px_#1a1550] outline-none"
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-[18px] bg-white p-4 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.12)] flex flex-col gap-2.5">
                <strong className="text-[15px] font-semibold text-[#1a1550]">
                  {isAr ? 'استخدم بريد الخريجين' : 'Use your alumni email'}
                </strong>
                <input
                  type="email"
                  dir="ltr"
                  value={value.verificationEmail}
                  onChange={(e) => onChange({ ...value, verificationEmail: e.target.value })}
                  placeholder="s.haddad@alumni.dunes.ac.ae"
                  className="w-full rounded-[10px] bg-[#f3f3fa] px-3 min-h-[44px] text-[14px] text-[#1a1550] border border-[#1a1550]/14 outline-none focus:border-[#1a1550]"
                />
              </div>

              <div className="rounded-[18px] bg-white p-4 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.12)] flex flex-col gap-2.5">
                <strong className="text-[15px] font-semibold text-[#1a1550]">
                  {isAr ? 'لا تملك بريد خريجين؟' : 'No alumni email?'}
                </strong>
                <span className="text-[13px] leading-[18px] text-[#524d7a]">
                  {isAr
                    ? 'ارفع شهادتك أو كشف الدرجات. يراجعها مكتب التوظيف عادةً خلال يومي عمل.'
                    : 'Upload your degree or transcript. The career office reviews it, usually within 2 working days.'}
                </span>
                <label className="inline-flex items-center justify-center gap-2 rounded-full bg-[#f3f3fa] px-4 py-2 text-[13px] font-semibold text-[#1a1550] hover:bg-[#e7e7f3] cursor-pointer self-start">
                  <Upload className="size-3.5" />
                  <span>{uploadedDocName || (isAr ? 'رفع مستند' : 'Upload document')}</span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) {
                        setUploadedDocName(f.name)
                        onChange({ ...value, pendingReview: true })
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSubStep(2)}
              className="rounded-full bg-white px-4 py-2.5 text-[14px] font-semibold text-[#1a1550] shadow-[inset_0_0_0_1px_rgba(26,21,80,0.16)]"
            >
              {isAr ? 'رجوع' : 'Back'}
            </button>
            <button
              type="button"
              onClick={() => {
                onChange({
                  ...value,
                  verified: isStudent && Boolean(value.verificationEmail || value.verificationCode),
                  pendingReview: !isStudent,
                })
                setSubStep(4)
              }}
              className="rounded-full bg-[#1a1550] px-5 py-2.5 text-[14px] font-semibold text-white"
            >
              {isStudent ? (isAr ? 'توثيق' : 'Verify') : isAr ? 'إرسال للمراجعة' : 'Send for review'}
            </button>
          </div>
        </div>
      )}

      {/* Stage 4: Confirmation & OneLink badge preview */}
      {subStep === 4 && (
        <div className="flex flex-col gap-4">
          <span className="flex size-14 items-center justify-center rounded-full bg-[#e2f79e] text-[#1a1550]">
            <Check className="size-7" />
          </span>

          <h1 className="text-[32px] leading-[36px] font-semibold tracking-[-0.02em] text-[#1a1550]">
            {value.verified
              ? isAr
                ? 'تم توثيقك بنجاح'
                : "You're verified"
              : isAr
                ? 'أُرسل إلى مكتب الخريجين'
                : 'Sent to the career office'}
          </h1>

          <p className="text-[15px] leading-[22px] text-[#524d7a]">
            {value.verified
              ? isAr
                ? 'شارتك الجامعية أصبحت مباشرة على رابط OneLink الخاص بك.'
                : 'Your university badge is ready for your OneLink. Students and alumni can now find you.'
              : isAr
                ? 'ستظهر الشارة كـ «قيد المراجعة» حتى التأكيد. يمكنك استخدام mentorshape فوراً.'
                : 'Your badge shows as Pending until they confirm. You can use mentorshape meanwhile.'}
          </p>

          {/* OneLink Affiliation Badge Preview Card (Screen 05) */}
          <div className="rounded-[20px] bg-white p-4 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.12)] flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span
                className={`flex size-12 shrink-0 items-center justify-center rounded-full font-semibold text-[16px] text-[#1a1550] ${
                  userRole === 'mentee' ? 'bg-[#e2f79e]' : 'bg-[#9dc4ff]'
                }`}
              >
                {(displayName || 'M').slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0">
                <div className="font-semibold text-[16px] text-[#1a1550] truncate">
                  {displayName || 'Your Name'}
                </div>
                <div className="font-mono text-[12px] text-[#524d7a]">
                  mentorshape.life/m/{handle || 'yourname'}
                </div>
              </div>
            </div>

            <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-[#f3f3fa] px-3 py-1.5 text-[13px] text-[#1a1550] self-start">
              <span className="inline-flex size-5 items-center justify-center rounded bg-[#1a1550] text-white font-bold text-[10px]">
                {value.orgShort || 'DU'}
              </span>
              <span className="font-semibold">{value.orgName || 'Dunes University'}</span>
              <span className="text-[#524d7a]">
                · {value.kind} {value.programme ? `· ${value.programme}` : ''}{' '}
                {value.graduationYear ? value.graduationYear : ''}
              </span>
              {value.verified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e2f79e] px-2 py-0.5 text-[11px] font-semibold">
                  <ShieldCheck className="size-3" />
                  {isAr ? 'موثّق' : 'Verified'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ffdce3] px-2 py-0.5 text-[11px] font-semibold">
                  <Clock className="size-3" />
                  {isAr ? 'قيد المراجعة' : 'Pending'}
                </span>
              )}
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-[16px] bg-white px-4 py-3.5 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.1)] cursor-pointer">
            <span className="text-[14px] font-semibold text-[#1a1550]">
              {isAr ? 'إظهار الشارة على رابط OneLink' : 'Show on my OneLink'}
            </span>
            <input
              type="checkbox"
              checked={value.showOnOneLink}
              onChange={(e) => onChange({ ...value, showOnOneLink: e.target.checked })}
              className="size-5 accent-[#1a1550]"
            />
          </label>
        </div>
      )}
    </div>
  )
}
