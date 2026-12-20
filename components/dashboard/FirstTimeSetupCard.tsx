'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, Plus, X } from 'lucide-react'
import { useI18n } from '@/lib/i18n'

export interface SetupChecklistItem {
  id: string
  title: string
  sub: string
  href: string
  done: boolean
}

interface FirstTimeSetupCardProps {
  firstName: string
  isMentor: boolean
  publicHandle?: string | null
  items: SetupChecklistItem[]
  hasSessions?: boolean
}

const ARCH_HEIGHTS = ['40%', '52%', '64%', '76%', '88%', '100%']

/**
 * Matches UI Screen 06: "First-time dashboard setup · web · 25"
 * Midnight setup progress card with 6 rising arches + 3 empty-state dashboard cards.
 */
export function FirstTimeSetupCard({
  firstName,
  isMentor,
  publicHandle,
  items,
  hasSessions = false,
}: FirstTimeSetupCardProps) {
  const { locale } = useI18n()
  const isAr = locale === 'ar'
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    try {
      if (localStorage.getItem('ms:setup-checklist-dismissed') === '1') {
        setDismissed(true)
      }
    } catch {}
  }, [])

  const completedCount = items.filter((i) => i.done).length
  const totalCount = items.length
  const firstIncompleteIdx = items.findIndex((i) => !i.done)

  if (dismissed || completedCount >= totalCount) {
    return null
  }

  const handleDismiss = () => {
    setDismissed(true)
    try {
      localStorage.setItem('ms:setup-checklist-dismissed', '1')
    } catch {}
  }

  const onelinkHref = publicHandle ? `/m/${publicHandle}` : '/dashboard/profile'

  return (
    <div className="flex flex-col gap-6">
      {/* Greeting header (Screen 06) */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[36px] sm:text-[44px] leading-[40px] sm:leading-[46px] font-semibold tracking-[-0.025em] text-[#1a1550]">
            {isAr ? `مرحباً، ${firstName}` : `Welcome, ${firstName}`}
          </h1>
          <p className="text-[16px] leading-[24px] text-[#524d7a]">
            {isAr
              ? 'ست خطوات سريعة ويكون رابط OneLink الخاص بك جاهزاً لأول جلسة.'
              : 'Six steps and your OneLink is ready for its first booking. Most people finish in ten minutes.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold text-[#524d7a] hover:bg-[#e7e7f3] hover:text-[#1a1550] transition-colors"
        >
          <X className="size-3.5" />
          <span>{isAr ? 'إخفاء القائمة' : 'Dismiss checklist'}</span>
        </button>
      </div>

      {/* Midnight Get Set Up Card (Screen 06) */}
      <section className="flex flex-wrap gap-6 rounded-[24px] bg-[#1a1550] p-6 text-white">
        {/* Left: Counter + 6 rising rounded arches */}
        <div className="flex-1 basis-[240px] flex flex-col justify-between gap-4">
          <span className="font-mono text-[12px] uppercase tracking-[0.08em] opacity-80">
            {isAr ? 'أكمل الإعداد' : 'Get set up'}
          </span>

          <span className="font-mono text-[60px] leading-[54px] font-medium tracking-[-0.04em]">
            {completedCount}
            <span className="text-[28px] opacity-60">/{totalCount}</span>
          </span>

          <div
            aria-hidden="true"
            className="grid grid-cols-6 gap-1.5 items-end h-[72px]"
          >
            {items.slice(0, 6).map((item, idx) => {
              const isCurrent = idx === firstIncompleteIdx
              const bg = item.done
                ? '#e2f79e'
                : isCurrent
                  ? '#ff5122'
                  : '#2a2470'
              return (
                <span
                  key={item.id}
                  style={{
                    height: ARCH_HEIGHTS[idx] || '100%',
                    background: bg,
                    borderRadius: '999px 999px 4px 4px',
                  }}
                  className="block transition-colors"
                />
              )
            })}
          </div>
        </div>

        {/* Right: 6 interactive checklist rows */}
        <ol className="flex-[2] basis-[380px] m-0 p-0 list-none flex flex-col gap-2">
          {items.map((item, idx) => {
            const isCurrent = idx === firstIncompleteIdx
            const dotBg = item.done ? '#e2f79e' : isCurrent ? '#ff5122' : '#2a2470'
            const dotColor = item.done || isCurrent ? '#1a1550' : '#ffffff'

            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 rounded-[14px] px-3.5 py-2.5 transition-colors ${
                    isCurrent
                      ? 'bg-[#2a2470]'
                      : 'hover:bg-white/8'
                  }`}
                >
                  <span
                    style={{ background: dotBg, color: dotColor }}
                    className="flex size-7 shrink-0 items-center justify-center rounded-full"
                  >
                    {item.done ? (
                      <Check className="size-3.5" />
                    ) : isCurrent ? (
                      <ArrowRight className="size-3.5 rtl:rotate-180" />
                    ) : (
                      <Plus className="size-3.5" />
                    )}
                  </span>

                  <span className="flex-1 min-w-0 flex flex-col">
                    <strong className="text-[15px] leading-[20px] font-semibold text-white truncate">
                      {item.title}
                    </strong>
                    <span className="text-[13px] leading-[18px] text-white/75 truncate">
                      {item.sub}
                    </span>
                  </span>

                  <span className="text-[13px] font-semibold text-white/90 shrink-0">
                    {item.done
                      ? isAr
                        ? 'تم'
                        : 'Done'
                      : isCurrent
                        ? isAr
                          ? 'ابدأ'
                          : 'Start'
                        : ''}
                  </span>
                </Link>
              </li>
            )
          })}
        </ol>
      </section>

      {/* Three Empty-State Cards (Screen 06: Up next, Requests, Streak) */}
      {!hasSessions && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <section className="rounded-[20px] bg-white p-5 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.1)] flex flex-col gap-3 min-h-[210px]">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#524d7a] font-semibold">
              {isAr ? 'القادم' : 'Up next'}
            </span>
            <div
              style={{
                backgroundColor: '#f3f3fa',
                backgroundImage:
                  'radial-gradient(rgba(26,21,80,0.14) 1.5px, transparent 1.5px)',
                backgroundSize: '20px 20px',
              }}
              className="flex-1 rounded-[14px] grid place-items-center p-4 text-center"
            >
              <div className="bg-white rounded-[12px] px-4 py-3.5 flex flex-col items-center gap-2 shadow-xs">
                <strong className="text-[15px] font-semibold text-[#1a1550]">
                  {isAr ? 'لا توجد جلسات بعد' : 'No sessions yet'}
                </strong>
                <span className="text-[13px] text-[#524d7a]">
                  {isAr
                    ? 'شارك رابط OneLink لتصل حجوزاتك هنا.'
                    : 'Share your OneLink and bookings land here.'}
                </span>
                <Link
                  href={onelinkHref}
                  className="inline-flex items-center justify-center rounded-full bg-[#1a1550] text-white px-4 py-1.5 text-[13px] font-semibold hover:bg-[#2a2470] mt-0.5"
                >
                  {isAr ? 'مشاركة OneLink' : 'Share my OneLink'}
                </Link>
              </div>
            </div>
          </section>

          <section className="rounded-[20px] bg-white p-5 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.1)] flex flex-col gap-3 min-h-[210px]">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#524d7a] font-semibold">
              {isAr ? 'الطلبات' : 'Requests'}
            </span>
            <div className="flex-1 flex flex-col justify-center gap-2.5">
              <strong className="text-[17px] leading-[22px] font-semibold text-[#1a1550]">
                {isMentor
                  ? isAr
                    ? 'طلاب يبحثون عن المساعدة في مجالك'
                    : 'Students are asking for help near you'
                  : isAr
                    ? 'ابدأ أول محادثة مع مرشد'
                    : 'Start your first mentoring conversation'}
              </strong>
              <span className="text-[14px] leading-[20px] text-[#524d7a]">
                {isMentor
                  ? isAr
                    ? 'استعرض الأهداف المنشورة واعرض المساعدة في موضوعاتك.'
                    : 'Browse learner goals in your topics and offer a first session.'
                  : isAr
                    ? 'شارك هدفك المصقول وتقدّم بطلب لجلسة تعارف مجانية.'
                    : 'Share your sharpened goal and request a free intro session.'}
              </span>
              <Link
                href={isMentor ? '/dashboard/collaborations' : '/dashboard/mentee/goals'}
                className="self-start inline-flex items-center justify-center rounded-full bg-[#f3f3fa] text-[#1a1550] px-4 py-2 text-[13px] font-semibold hover:bg-[#e7e7f3]"
              >
                {isMentor
                  ? isAr
                    ? 'استعراض الطلبات'
                    : 'Browse requests'
                  : isAr
                    ? 'عرض أهدافي'
                    : 'View my goals'}
              </Link>
            </div>
          </section>

          <section className="rounded-[20px] bg-white p-5 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.1)] flex flex-col gap-3 min-h-[210px]">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#524d7a] font-semibold">
              {isAr ? 'السلسلة الأسبوعية' : 'Streak'}
            </span>
            <div className="flex-1 flex flex-col justify-center gap-2">
              <span className="font-mono text-[40px] leading-[40px] font-medium tracking-[-0.03em] text-[#1a1550]">
                0
              </span>
              <span className="text-[14px] leading-[20px] text-[#524d7a]">
                {isAr
                  ? 'أول جلسة تبدأ سلسلتك. تُحتسب السلاسل بالأسابيع، فجلسة أو خطوة أسبوعياً تحافظ عليها.'
                  : 'Your first session starts it. Streaks count weeks, so one session a week keeps it going.'}
              </span>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
