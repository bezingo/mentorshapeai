'use client'

import { motion, useReducedMotion } from 'motion/react'
import { RiAddLine, RiCheckLine } from '@remixicon/react'
import { HAIRLINE } from '@/components/dashboard/ui'
import { cx } from '@/utils/cx'

interface CompletionItem {
  name: string
  points: number
  completed: boolean
}

interface ProfileCompletionWidgetProps {
  /** Card heading. */
  title?: string
  /** Stored score from the server. When it is missing, the score is worked out from the list below. */
  completionPercentage?: number | null
  profile: {
    avatar_url?: string | null
    display_name?: string | null
    headline?: string | null
    country?: string | null
    city?: string | null
    bio?: string | null
    date_of_birth?: string | null
    gender?: string | null
    nationality?: string | null
    languages_spoken?: string[]
    can_mentor_for?: string[]
    want_to_learn?: string[]
    specializations?: string[]
    hobbies?: string[]
  }
  workExperiencesCount: number
  educationsCount: number
  skillsCount: number
  className?: string
}

const RING_TRANSITION = { duration: 0.5, ease: [0.22, 1, 0.36, 1] } as const

/**
 * How complete the profile is, and what is still missing. The missing parts
 * lead, because they are what the person can act on; finished parts are a count.
 */
export function ProfileCompletionWidget({
  title = 'Profile strength',
  completionPercentage,
  profile,
  workExperiencesCount,
  educationsCount,
  skillsCount,
  className,
}: ProfileCompletionWidgetProps) {
  const reduceMotion = useReducedMotion()

  const completionItems: CompletionItem[] = [
    { name: 'Account set up', points: 10, completed: true },
    { name: 'Photo', points: 5, completed: !!profile.avatar_url },
    { name: 'Name and headline', points: 10, completed: !!(profile.display_name && profile.headline) },
    { name: 'Location', points: 5, completed: !!(profile.country && profile.city) },
    { name: 'Date of birth', points: 5, completed: !!profile.date_of_birth },
    { name: 'Gender', points: 5, completed: !!profile.gender },
    { name: 'Nationality', points: 5, completed: !!profile.nationality },
    {
      name: 'Traits',
      points: 20,
      completed:
        (profile.languages_spoken?.length || 0) > 0 ||
        (profile.can_mentor_for?.length || 0) > 0 ||
        (profile.want_to_learn?.length || 0) > 0 ||
        (profile.specializations?.length || 0) > 0 ||
        (profile.hobbies?.length || 0) > 0,
    },
    { name: 'Biography', points: 10, completed: !!profile.bio },
    { name: 'Work history', points: 15, completed: workExperiencesCount > 0 },
    { name: 'Education', points: 10, completed: educationsCount > 0 },
    { name: 'Skills', points: 10, completed: skillsCount > 0 },
  ]

  const missing = completionItems.filter((item) => !item.completed)
  const doneCount = completionItems.length - missing.length

  // The stored score when there is one; otherwise the points earned so far.
  const earned = completionItems.reduce((total, item) => total + (item.completed ? item.points : 0), 0)
  const stored = typeof completionPercentage === 'number' && Number.isFinite(completionPercentage) ? completionPercentage : null
  const percent = Math.max(0, Math.min(100, Math.round(stored ?? earned)))

  const radius = 40
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (percent / 100) * circumference

  return (
    <section
      aria-label={title}
      className={cx('flex flex-col gap-5 rounded-ms-lg bg-ms-surface-000 p-5 sm:p-6', HAIRLINE, className)}
    >
      <div className="flex items-center gap-4">
        <div className="relative size-20 shrink-0" role="img" aria-label={`${percent}%`}>
          <svg className="size-full -rotate-90" viewBox="0 0 100 100" aria-hidden>
            <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--color-ms-surface-200)" strokeWidth="10" />
            <motion.circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="var(--color-ms-ember)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={reduceMotion ? false : { strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={RING_TRANSITION}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-ms-label text-ms-ink" aria-hidden>
            {percent}%
          </span>
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-ms-title text-ms-ink">{title}</h2>
          <p className="text-ms-body-s text-ms-ink-muted">
            {doneCount} of {completionItems.length} parts done
          </p>
        </div>
      </div>

      {missing.length > 0 ? (
        <details className="group lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-[10px] text-ms-label-s text-ms-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ms-focus [&::-webkit-details-marker]:hidden">
            <span>What is left ({missing.length})</span>
            <RiAddLine className="size-4 shrink-0 transition-transform duration-150 group-open:rotate-45" aria-hidden />
          </summary>
          <MissingList items={missing} className="pt-2" />
        </details>
      ) : null}

      {missing.length > 0 ? (
        <div className="hidden flex-col gap-3 lg:flex">
          <p className="text-ms-eyebrow uppercase text-ms-ink-muted">What is left</p>
          <MissingList items={missing} />
        </div>
      ) : (
        <p className="flex items-center gap-2 text-ms-body-s text-ms-success">
          <RiCheckLine className="size-4 shrink-0" aria-hidden />
          Every part of your profile is filled in.
        </p>
      )}
    </section>
  )
}

function MissingList({ items, className }: { items: CompletionItem[]; className?: string }) {
  return (
    <ul className={cx('flex flex-col gap-2', className)}>
      {items.map((item) => (
        <li key={item.name} className="flex items-center justify-between gap-3 text-ms-body-s">
          <span className="flex min-w-0 items-center gap-2 text-ms-ink">
            <span className="size-1.5 shrink-0 rounded-full bg-ms-line-strong" aria-hidden />
            <span className="truncate">{item.name}</span>
          </span>
          <span className="shrink-0 text-ms-ink-muted">+{item.points}%</span>
        </li>
      ))}
    </ul>
  )
}
