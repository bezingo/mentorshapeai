'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  RiArrowRightSLine,
  RiCalendarLine,
  RiCheckboxBlankCircleLine,
  RiCheckboxCircleFill,
  RiCheckLine,
  RiExternalLinkLine,
  RiFileCopyLine,
  RiFireLine,
  RiInboxLine,
} from '@remixicon/react'
import { cx } from '@/utils/cx'
import type { DashboardCopy } from './dashboard-copy'
import type {
  DashboardAvailabilitySlot,
  DashboardCollaboration,
  DashboardGoal,
  DashboardOffer,
} from './types'
import { buttonClass, Eyebrow, FOCUS_RING, HAIRLINE, PersonAvatar } from './ui'

type IconComponent = React.ComponentType<{ className?: string }>

/* -------------------------------------------------------------------------- */
/* Shared                                                                     */
/* -------------------------------------------------------------------------- */

export function SectionHeading({
  id,
  title,
  action,
}: {
  id: string
  title: string
  action?: { label: string; href: string }
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 id={id} className="text-ms-title text-ms-ink">
        {title}
      </h2>
      {action && (
        <Link
          href={action.href}
          className={cx(
            'inline-flex items-center gap-0.5 rounded-ms-sm text-ms-label-s text-ms-ink-muted hover:text-ms-ink',
            FOCUS_RING
          )}
        >
          {action.label}
          <RiArrowRightSLine className="size-4 rtl:rotate-180" aria-hidden />
        </Link>
      )}
    </div>
  )
}

type CopyState = 'idle' | 'copied' | 'failed'

/** Copies the public OneLink address and records the share, like the profile share button does. */
export function useCopyOneLink(handle: string | null, profileId: string) {
  const [state, setState] = useState<CopyState>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const copy = useCallback(async () => {
    if (!handle) return
    let next: CopyState = 'copied'
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/m/${handle}`)
      // Fire and forget: analytics must never block or break the copy
      fetch('/api/onelink/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile_id: profileId, event_type: 'copy_link' }),
      }).catch(() => {})
    } catch {
      next = 'failed'
    }
    setState(next)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), next === 'copied' ? 2200 : 6000)
  }, [handle, profileId])

  return { state, copy }
}

/* -------------------------------------------------------------------------- */
/* Stat tiles                                                                 */
/* -------------------------------------------------------------------------- */

export interface StatTile {
  id: string
  label: string
  value: string
  hint: string
  href: string
  icon: IconComponent
  /** The first tile carries the role colour: sky for mentors, lime for learners. */
  tint?: 'sky' | 'lime'
}

export function StatTiles({ tiles }: { tiles: StatTile[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {tiles.map((tile) => {
        const Icon = tile.icon
        return (
          <li key={tile.id} className="min-w-0">
            <Link
              href={tile.href}
              className={cx(
                'group flex h-full flex-col gap-3 rounded-ms-lg p-4 transition-shadow duration-150 sm:p-6',
                tile.tint === 'sky'
                  ? 'bg-ms-sky text-ms-on-tint hover:shadow-[0_0_0_4px_var(--color-ms-surface-200)]'
                  : tile.tint === 'lime'
                    ? 'bg-ms-lime text-ms-on-tint hover:shadow-[0_0_0_4px_var(--color-ms-surface-200)]'
                    : cx('bg-ms-surface-000 text-ms-ink hover:shadow-[inset_0_0_0_1.5px_var(--color-ms-line-strong)]', HAIRLINE),
                FOCUS_RING
              )}
            >
              <span className="flex items-center gap-1.5 text-ms-eyebrow uppercase">
                <Icon className="size-4 shrink-0" aria-hidden />
                <span className="truncate">{tile.label}</span>
              </span>
              <span className="font-mono text-ms-numeral" dir="ltr">
                {tile.value}
              </span>
              <span className={cx('text-ms-body-s', tile.tint ? 'text-ms-on-tint/80' : 'text-ms-ink-muted')}>
                {tile.hint}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/* -------------------------------------------------------------------------- */
/* Up next                                                                    */
/* -------------------------------------------------------------------------- */

export function UpNextEmpty({
  title,
  body,
  action,
  status,
}: {
  title: string
  body: string
  action: ReactNode
  /** Live message for screen readers (copy confirmation). */
  status?: string
}) {
  return (
    // Dotted frame = an empty slot. The 8px gap keeps the inner corner concentric (20 - 8 = 12).
    <div
      className={cx(
        'rounded-ms-lg bg-ms-surface-100 bg-[radial-gradient(var(--color-ms-line-strong)_1px,transparent_1px)] bg-[length:12px_12px] p-2',
        HAIRLINE
      )}
    >
      <div
        className={cx(
          'flex flex-col items-start gap-4 rounded-ms-md bg-ms-surface-000 p-4 sm:flex-row sm:items-center sm:p-5',
          HAIRLINE
        )}
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ms-surface-200 text-ms-ink">
          <RiCalendarLine className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-ms-label text-ms-ink">{title}</p>
          <p className="mt-0.5 max-w-xl text-ms-body text-ms-ink-muted">{body}</p>
        </div>
        {action}
        <span className="sr-only" role="status" aria-live="polite">
          {status ?? ''}
        </span>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Requests and people                                                        */
/* -------------------------------------------------------------------------- */

export function RequestsEmpty({ copy }: { copy: DashboardCopy }) {
  return (
    <div className={cx('flex items-start gap-4 rounded-ms-lg bg-ms-surface-000 p-4 sm:items-center sm:p-5', HAIRLINE)}>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ms-surface-200 text-ms-ink">
        <RiInboxLine className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-ms-label text-ms-ink">{copy.requests.emptyTitle}</p>
        <p className="mt-0.5 text-ms-body text-ms-ink-muted">{copy.requests.emptyBody}</p>
      </div>
    </div>
  )
}

function statusLabel(item: DashboardCollaboration, copy: DashboardCopy) {
  if (item.status === 'pending') return item.role === 'mentor' ? copy.people.statusNew : copy.people.statusWaiting
  if (item.status === 'accepted' || item.status === 'active') return copy.people.statusActive
  if (item.status === 'completed') return copy.people.statusCompleted
  return item.status
}

/**
 * A list of collaboration rows. `emphasis` rows are requests waiting on the
 * mentor: they get a filled "Review" pill so the action is impossible to miss.
 */
export function CollaborationList({
  items,
  copy,
  emphasis = false,
  labelledBy,
}: {
  items: DashboardCollaboration[]
  copy: DashboardCopy
  emphasis?: boolean
  labelledBy: string
}) {
  return (
    <ul aria-labelledby={labelledBy} className="flex flex-col gap-2">
      {items.map((item) => {
        const name = item.personName || (item.role === 'mentor' ? copy.roleLearner : copy.roleMentor)
        const isLive = item.status === 'accepted' || item.status === 'active'
        return (
          <li key={item.id}>
            <Link
              href={`/dashboard/collaborations/${item.id}`}
              className={cx(
                'group flex items-center gap-3 rounded-ms-md bg-ms-surface-000 p-4 transition-shadow duration-150 hover:shadow-[inset_0_0_0_1.5px_var(--color-ms-line-strong)]',
                HAIRLINE,
                FOCUS_RING
              )}
            >
              {/* The other person: learners are lime, mentors are sky */}
              <PersonAvatar name={name} src={item.personAvatar} tone={item.role === 'mentor' ? 'mentee' : 'mentor'} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-ms-label text-ms-ink">{name}</span>
                <span className="block truncate text-ms-body-s text-ms-ink-muted">
                  {item.goalTitle ?? copy.requests.noGoal}
                </span>
              </span>
              {emphasis ? (
                <span className={buttonClass('primary', 'sm', 'pointer-events-none')}>{copy.requests.review}</span>
              ) : (
                <>
                  <span
                    className={cx(
                      'hidden shrink-0 rounded-full px-2.5 py-1 text-ms-label-s sm:inline-flex',
                      isLive ? 'bg-ms-lime text-ms-on-tint' : 'bg-ms-surface-200 text-ms-ink'
                    )}
                  >
                    {statusLabel(item, copy)}
                  </span>
                  <RiArrowRightSLine className="size-5 shrink-0 text-ms-ink-subtle rtl:rotate-180" aria-hidden />
                </>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/* -------------------------------------------------------------------------- */
/* OneLink (mentor)                                                           */
/* -------------------------------------------------------------------------- */

export function OneLinkCard({
  handle,
  profileId,
  copy,
}: {
  handle: string | null
  profileId: string
  copy: DashboardCopy
}) {
  const { state, copy: copyLink } = useCopyOneLink(handle, profileId)
  // The host is only known in the browser; until then show the path alone
  const [host, setHost] = useState('')
  useEffect(() => {
    const frame = requestAnimationFrame(() => setHost(window.location.host))
    return () => cancelAnimationFrame(frame)
  }, [])

  if (!handle) {
    return (
      <section aria-labelledby="onelink-heading" className="flex flex-col items-start gap-3 rounded-ms-lg bg-ms-sky p-6 text-ms-on-tint">
        <Eyebrow>{copy.oneLink.eyebrow}</Eyebrow>
        <div>
          <h2 id="onelink-heading" className="text-ms-title">
            {copy.oneLink.claimTitle}
          </h2>
          <p className="mt-1 text-ms-body">{copy.oneLink.claimBody}</p>
        </div>
        <Link href="/dashboard/profile#onelink" className={buttonClass('onTint', 'sm')}>
          {copy.oneLink.claimCta}
        </Link>
      </section>
    )
  }

  return (
    <section aria-labelledby="onelink-heading" className="flex flex-col items-start gap-3 rounded-ms-lg bg-ms-sky p-6 text-ms-on-tint">
      <h2 id="onelink-heading" className="text-ms-eyebrow uppercase">
        {copy.oneLink.eyebrow}
      </h2>
      <div className="w-full min-w-0">
        <p className="break-all font-mono text-[17px] font-medium leading-6" dir="ltr">
          {host && <span className="opacity-70">{host}</span>}
          /m/{handle}
        </p>
        <p className="mt-1 text-ms-body-s text-ms-on-tint/80">{copy.oneLink.readyBody}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={copyLink} className={buttonClass('onTint', 'sm')}>
          {state === 'copied' ? (
            <RiCheckLine className="size-4" aria-hidden />
          ) : (
            <RiFileCopyLine className="size-4" aria-hidden />
          )}
          {state === 'copied' ? copy.oneLink.copied : copy.oneLink.copy}
        </button>
        <Link
          href={`/m/${handle}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass('onTintOutline', 'sm')}
        >
          {copy.oneLink.preview}
          <RiExternalLinkLine className="size-4" aria-hidden />
        </Link>
      </div>
      <p role="status" aria-live="polite" className={cx('text-ms-body-s', state === 'failed' ? 'block' : 'sr-only')}>
        {state === 'copied' ? copy.oneLink.copied : state === 'failed' ? copy.oneLink.copyFailed : ''}
      </p>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* What people can book (mentor)                                              */
/* -------------------------------------------------------------------------- */

function minutesBetween(start: string, end: string) {
  const toMinutes = (value: string) => {
    const [h, m] = value.split(':').map((part) => Number.parseInt(part, 10))
    return Number.isFinite(h) ? h * 60 + (Number.isFinite(m) ? m : 0) : NaN
  }
  const diff = toMinutes(end) - toMinutes(start)
  return Number.isFinite(diff) && diff > 0 ? diff : 0
}

/** Total open hours in a week, as a short number like "6" or "7.5". */
export function weeklyHours(slots: DashboardAvailabilitySlot[]) {
  const minutes = slots.reduce((sum, slot) => sum + minutesBetween(slot.startTime, slot.endTime), 0)
  const hours = Math.round((minutes / 60) * 2) / 2
  return Number.isInteger(hours) ? String(hours) : hours.toFixed(1)
}

function dayNames(slots: DashboardAvailabilitySlot[], locale: string) {
  const days = Array.from(new Set(slots.map((slot) => slot.dayOfWeek))).sort((a, b) => a - b)
  const format = new Intl.DateTimeFormat(locale === 'ar' ? 'ar' : 'en', { weekday: 'short', timeZone: 'UTC' })
  // 1 January 2023 was a Sunday, so day N of the week is 1 + N January
  return days.map((day) => format.format(new Date(Date.UTC(2023, 0, 1 + day))))
}

function offerMeta(offer: DashboardOffer, copy: DashboardCopy, locale: string) {
  const parts: string[] = []
  if (offer.durationMinutes) parts.push(copy.bookable.minutes(offer.durationMinutes))
  if (!offer.priceCents) {
    parts.push(copy.bookable.free)
  } else {
    try {
      parts.push(
        new Intl.NumberFormat(locale === 'ar' ? 'ar' : 'en', {
          style: 'currency',
          currency: (offer.currency || 'USD').toUpperCase(),
          maximumFractionDigits: offer.priceCents % 100 === 0 ? 0 : 2,
        }).format(offer.priceCents / 100)
      )
    } catch {
      parts.push(`${(offer.priceCents / 100).toFixed(2)} ${offer.currency ?? ''}`.trim())
    }
  }
  return parts.join(' · ')
}

export function BookableCard({
  offers,
  availability,
  copy,
  locale,
}: {
  offers: DashboardOffer[]
  availability: DashboardAvailabilitySlot[]
  copy: DashboardCopy
  locale: string
}) {
  const shownOffers = offers.slice(0, 3)
  const rowLink = cx('inline-flex items-center gap-0.5 rounded-ms-sm text-ms-label-s text-ms-ink-muted hover:text-ms-ink', FOCUS_RING)

  return (
    <section aria-labelledby="bookable-heading" className={cx('flex flex-col gap-4 rounded-ms-lg bg-ms-surface-000 p-6 text-ms-ink', HAIRLINE)}>
      <h2 id="bookable-heading" className="text-ms-eyebrow uppercase text-ms-ink-muted">
        {copy.bookable.eyebrow}
      </h2>

      {/* Offers */}
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-ms-label">{copy.bookable.offers}</h3>
          {offers.length > 0 && (
            <Link href="/dashboard/mentor/offers" className={rowLink}>
              {copy.bookable.manageOffers}
              <RiArrowRightSLine className="size-4 rtl:rotate-180" aria-hidden />
            </Link>
          )}
        </div>
        {offers.length === 0 ? (
          <div className="flex flex-col items-start gap-3">
            <p className="text-ms-body text-ms-ink-muted">{copy.bookable.noOffers}</p>
            <Link href="/dashboard/mentor/offers" className={buttonClass('secondary', 'sm')}>
              {copy.bookable.addOffer}
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {shownOffers.map((offer) => (
              <li key={offer.id} className="flex items-center justify-between gap-3 rounded-ms-sm bg-ms-surface-100 px-3 py-2.5">
                <span className={cx('min-w-0 truncate text-ms-body', !offer.isActive && 'text-ms-ink-subtle')}>
                  {offer.title}
                </span>
                <span className="shrink-0 font-mono text-ms-mono text-ms-ink-muted">
                  {offer.isActive ? offerMeta(offer, copy, locale) : copy.bookable.paused}
                </span>
              </li>
            ))}
            {offers.length > shownOffers.length && (
              <li className="px-3 text-ms-body-s text-ms-ink-muted">
                {copy.goal.moreMilestones(offers.length - shownOffers.length)}
              </li>
            )}
          </ul>
        )}
      </div>

      <div className="h-px bg-ms-line" aria-hidden />

      {/* Open times */}
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-ms-label">{copy.bookable.openTimes}</h3>
          {availability.length > 0 && (
            <Link href="/dashboard/mentor/availability" className={rowLink}>
              {copy.bookable.editTimes}
              <RiArrowRightSLine className="size-4 rtl:rotate-180" aria-hidden />
            </Link>
          )}
        </div>
        {availability.length === 0 ? (
          <div className="flex flex-col items-start gap-3">
            <p className="text-ms-body text-ms-ink-muted">{copy.bookable.noTimes}</p>
            <Link href="/dashboard/mentor/availability" className={buttonClass('secondary', 'sm')}>
              {copy.bookable.setTimes}
            </Link>
          </div>
        ) : (
          <p className="text-ms-body text-ms-ink-muted">
            <span className="text-ms-ink">{dayNames(availability, locale).join(locale === 'ar' ? '، ' : ', ')}</span>
            {' · '}
            {copy.bookable.hoursAWeek(weeklyHours(availability))}
          </p>
        )}
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Goal (learner)                                                             */
/* -------------------------------------------------------------------------- */

export function GoalCard({ goal, copy }: { goal: DashboardGoal | null; copy: DashboardCopy }) {
  if (!goal) {
    return (
      <section aria-labelledby="goal-heading" className="flex flex-col items-start gap-3 rounded-ms-lg bg-ms-lime p-6 text-ms-on-tint">
        <Eyebrow>{copy.goal.eyebrow}</Eyebrow>
        <div>
          <h2 id="goal-heading" className="text-ms-title">
            {copy.goal.emptyTitle}
          </h2>
          <p className="mt-1 text-ms-body">{copy.goal.emptyBody}</p>
        </div>
        <Link href="/dashboard/mentee/goals/new" className={buttonClass('onTint', 'sm')}>
          {copy.goal.emptyCta}
        </Link>
      </section>
    )
  }

  const total = goal.milestones.length
  const done = goal.milestones.filter((milestone) => milestone.done).length
  // Show what is still open first, so the list reads as "what to do next"
  const ordered = [...goal.milestones.filter((m) => !m.done), ...goal.milestones.filter((m) => m.done)]
  const shown = ordered.slice(0, 4)

  return (
    <section aria-labelledby="goal-heading" className="flex flex-col items-start gap-3 rounded-ms-lg bg-ms-lime p-6 text-ms-on-tint">
      <Eyebrow>{copy.goal.eyebrow}</Eyebrow>
      <div className="min-w-0">
        <h2 id="goal-heading" className="text-ms-title">
          {goal.title}
        </h2>
        {goal.statement && goal.statement !== goal.title && (
          <p className="mt-1 line-clamp-3 text-ms-body">{goal.statement}</p>
        )}
      </div>

      {total === 0 ? (
        <p className="text-ms-body text-ms-on-tint/80">{copy.goal.noMilestones}</p>
      ) : (
        <>
          <ul className="flex w-full flex-col gap-1.5">
            {shown.map((milestone) => (
              <li key={milestone.id} className="flex items-start gap-2 text-ms-body-s leading-5">
                {milestone.done ? (
                  <RiCheckboxCircleFill className="mt-px size-[18px] shrink-0" aria-hidden />
                ) : (
                  <RiCheckboxBlankCircleLine className="mt-px size-[18px] shrink-0" aria-hidden />
                )}
                <span className={cx('min-w-0', milestone.done && 'line-through opacity-70')}>{milestone.title}</span>
                <span className="sr-only">({milestone.done ? copy.goal.done : copy.goal.todo})</span>
              </li>
            ))}
            {total > shown.length && (
              <li className="ps-[26px] text-ms-body-s text-ms-on-tint/80">{copy.goal.moreMilestones(total - shown.length)}</li>
            )}
          </ul>

          <div className="w-full">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-ms-label-s">{copy.goal.milestones}</span>
              <span className="font-mono text-ms-mono" dir="ltr">
                {done} / {total}
              </span>
            </div>
            <div
              className="mt-1.5 flex gap-1"
              role="progressbar"
              aria-label={copy.goal.milestones}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={done}
            >
              {total <= 10 ? (
                goal.milestones.map((milestone, index) => (
                  <span
                    key={milestone.id}
                    className={cx('h-2.5 flex-1 rounded-full', index < done ? 'bg-ms-midnight' : 'bg-ms-midnight/15')}
                  />
                ))
              ) : (
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-ms-midnight/15">
                  <span className="block h-full rounded-full bg-ms-midnight" style={{ width: `${(done / total) * 100}%` }} />
                </span>
              )}
            </div>
          </div>
        </>
      )}

      <Link href={`/dashboard/mentee/goals/${goal.id}`} className={buttonClass('onTint', 'sm')}>
        {copy.goal.open}
      </Link>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Streak                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Weekly streak (flow 106). There is no session data yet, so `weeks` is 0 for
 * everyone and the card explains what starts the streak. Pass the real number
 * once sessions are recorded.
 */
export function StreakCard({ weeks = 0, rule, copy }: { weeks?: number; rule: string; copy: DashboardCopy }) {
  const pips = 6
  return (
    <section aria-labelledby="streak-heading" className="flex flex-col gap-3 rounded-ms-lg bg-ms-midnight p-6 text-ms-on-midnight">
      <h2 id="streak-heading" className="flex items-center gap-1.5 text-ms-eyebrow uppercase text-ms-on-midnight/80">
        <RiFireLine className="size-4" aria-hidden />
        {copy.streak.eyebrow}
      </h2>
      <div className="flex items-end justify-between gap-4">
        <p className="flex items-baseline gap-2">
          <span className="font-mono text-[48px] font-medium leading-[44px] tracking-[-0.02em]" dir="ltr">
            {weeks}
          </span>
          <span className="text-ms-label">{copy.streak.weeks}</span>
        </p>
        {/* One pip per week; the last one is this week */}
        <div className="flex gap-1" aria-hidden>
          {Array.from({ length: pips }, (_, index) => {
            const kept = index >= pips - Math.min(weeks, pips)
            const thisWeek = index === pips - 1
            return (
              <span
                key={index}
                className={cx(
                  'h-[30px] w-[22px] rounded-b-[4px] rounded-t-[11px]',
                  kept ? 'bg-ms-lime' : 'bg-ms-midnight-700',
                  thisWeek && !kept && 'shadow-[inset_0_0_0_2px_var(--color-ms-ember)]'
                )}
              />
            )
          })}
        </div>
      </div>
      <p className="text-ms-body-s text-ms-on-midnight/80">{rule}</p>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Become a mentor (learners only)                                            */
/* -------------------------------------------------------------------------- */

export function BecomeMentorCard({ copy }: { copy: DashboardCopy }) {
  return (
    <section aria-labelledby="become-mentor-heading" className={cx('flex flex-col items-start gap-3 rounded-ms-lg bg-ms-surface-000 p-6 text-ms-ink', HAIRLINE)}>
      <div>
        <h2 id="become-mentor-heading" className="text-ms-label">
          {copy.becomeMentor.title}
        </h2>
        <p className="mt-1 text-ms-body text-ms-ink-muted">{copy.becomeMentor.body}</p>
      </div>
      <Link href="/mentor/onboarding" className={buttonClass('secondary', 'sm')}>
        {copy.becomeMentor.cta}
      </Link>
    </section>
  )
}
