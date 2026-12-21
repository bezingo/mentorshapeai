'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import {
  RiBuilding2Line,
  RiCheckLine,
  RiFileCopyLine,
  RiFlagLine,
  RiFocus2Line,
  RiInboxLine,
  RiPriceTag3Line,
  RiSeedlingLine,
  RiSendPlaneLine,
  RiTeamLine,
  RiTimeLine,
  RiUserStarLine,
} from '@remixicon/react'
import { useI18n } from '@/lib/i18n'
import { getDashboardCopy } from './dashboard-copy'
import {
  BecomeMentorCard,
  BookableCard,
  CollaborationList,
  GoalCard,
  OneLinkCard,
  RequestsEmpty,
  SectionHeading,
  StatTiles,
  StreakCard,
  UpNextEmpty,
  useCopyOneLink,
  weeklyHours,
  type StatTile,
} from './sections'
import { SetupCard, SetupResumeRow, type ResolvedSetupItem } from './setup-card'
import type { DashboardHomeData } from './types'
import { buttonClass } from './ui'

/* -------------------------------------------------------------------------- */
/* "Hide for now" is remembered on this device                                */
/* -------------------------------------------------------------------------- */

const HIDE_KEY = 'ms:setup-checklist-dismissed'
const hideListeners = new Set<() => void>()
// Used when the browser blocks storage (private mode): the choice then lasts for this visit
let hiddenInMemory: boolean | null = null

function subscribeHidden(listener: () => void) {
  hideListeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    hideListeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

function readHidden() {
  if (hiddenInMemory !== null) return hiddenInMemory
  try {
    return window.localStorage.getItem(HIDE_KEY) === '1'
  } catch {
    return false
  }
}

function writeHidden(hidden: boolean) {
  hiddenInMemory = hidden
  try {
    if (hidden) window.localStorage.setItem(HIDE_KEY, '1')
    else window.localStorage.removeItem(HIDE_KEY)
  } catch {
    // Storage blocked: the in-memory value above still applies
  }
  hideListeners.forEach((listener) => listener())
}

/* -------------------------------------------------------------------------- */
/* Home                                                                       */
/* -------------------------------------------------------------------------- */

interface DashboardHomeProps {
  data: DashboardHomeData
  /**
   * Weeks in the current streak. Nothing records sessions yet, so this stays 0
   * until that exists; do not pass a made-up number.
   */
  streakWeeks?: number
}

export function DashboardHome({ data, streakWeeks = 0 }: DashboardHomeProps) {
  const { locale } = useI18n()
  const copy = getDashboardCopy(locale)
  const roleKey = data.isMentor ? 'mentor' : 'mentee'

  const items: ResolvedSetupItem[] = useMemo(
    () =>
      data.setupItems.flatMap((item) => {
        const words = copy.setupItems[roleKey][item.id]
        if (!words) return []
        return [
          {
            id: item.id,
            href: item.href,
            done: item.done,
            title: words.title,
            sub: item.done ? (item.detail ?? words.doneSub) : words.sub,
            cta: words.cta,
          },
        ]
      }),
    [data.setupItems, copy, roleKey]
  )

  const doneSteps = items.filter((item) => item.done).length
  const openSteps = items.length - doneSteps

  const hidden = useSyncExternalStore(subscribeHidden, readHidden, () => false)
  const setupMode = openSteps > 0 && !hidden

  // Keep keyboard and screen reader users in place when the checklist is hidden or shown again
  const setupHeadingRef = useRef<HTMLHeadingElement>(null)
  const resumeButtonRef = useRef<HTMLButtonElement>(null)
  const focusAfterSwap = useRef<'setup' | 'resume' | null>(null)
  useEffect(() => {
    if (focusAfterSwap.current === 'resume') resumeButtonRef.current?.focus()
    if (focusAfterSwap.current === 'setup') setupHeadingRef.current?.focus()
    focusAfterSwap.current = null
  }, [hidden])

  const hide = useCallback(() => {
    focusAfterSwap.current = 'resume'
    writeHidden(true)
  }, [])
  const show = useCallback(() => {
    focusAfterSwap.current = 'setup'
    writeHidden(false)
  }, [])

  /* ------------------------------ Derived facts ------------------------------ */

  const asMentor = data.collaborations.filter((item) => item.role === 'mentor')
  const asMentee = data.collaborations.filter((item) => item.role === 'mentee')
  const isLive = (status: string) => status === 'accepted' || status === 'active'

  const requestsWaiting = asMentor.filter((item) => item.status === 'pending')
  const peopleMentored = asMentor.filter((item) => isLive(item.status)).length
  const mentors = asMentee.filter((item) => isLive(item.status)).length
  const requestsSent = asMentee.filter((item) => item.status === 'pending').length
  const otherPeople = data.collaborations.filter((item) => !(item.role === 'mentor' && item.status === 'pending'))

  const activeOffers = data.offers.filter((offer) => offer.isActive).length
  const milestonesTotal = data.goal?.milestones.length ?? 0
  const milestonesDone = data.goal?.milestones.filter((milestone) => milestone.done).length ?? 0

  const { state: copyState, copy: copyOneLink } = useCopyOneLink(data.publicHandle, data.profileId)

  /* -------------------------------- Greeting -------------------------------- */

  let statusLine: string
  if (setupMode) {
    statusLine = copy.status.setup(doneSteps, items.length)
  } else if (data.isMentor) {
    statusLine = !data.publicHandle
      ? copy.status.mentorNoHandle
      : requestsWaiting.length > 0
        ? copy.status.mentorRequests(requestsWaiting.length)
        : copy.status.mentorNoRequests
  } else if (data.goal) {
    statusLine =
      milestonesTotal > 0
        ? copy.status.menteeGoal(milestonesDone, milestonesTotal, data.goal.title)
        : copy.status.menteeGoalNoMilestones(data.goal.title)
  } else {
    statusLine = copy.status.menteeNoGoal
  }

  /* ------------------------------- Stat tiles ------------------------------- */

  const mentorTiles: StatTile[] = [
    {
      id: 'requests-waiting',
      label: copy.stats.requestsWaiting,
      value: String(requestsWaiting.length),
      hint: copy.stats.requestsWaitingHint,
      href: '/dashboard/collaborations',
      icon: RiInboxLine,
    },
    {
      id: 'people-you-mentor',
      label: copy.stats.peopleYouMentor,
      value: String(peopleMentored),
      hint: copy.stats.peopleYouMentorHint,
      href: '/dashboard/collaborations',
      icon: RiTeamLine,
    },
    {
      id: 'active-offers',
      label: copy.stats.activeOffers,
      value: String(activeOffers),
      hint: copy.stats.activeOffersHint,
      href: '/dashboard/mentor/offers',
      icon: RiPriceTag3Line,
    },
    {
      id: 'open-hours',
      label: copy.stats.openHours,
      value: weeklyHours(data.availability),
      hint: copy.stats.openHoursHint,
      href: '/dashboard/mentor/availability',
      icon: RiTimeLine,
    },
  ]
  const milestoneTile: StatTile = {
    id: 'milestones-done',
    label: copy.stats.milestonesDone,
    value: data.goal ? `${milestonesDone}/${milestonesTotal}` : '0',
    hint: data.goal ? copy.stats.milestonesDoneHint : copy.stats.milestonesNoGoalHint,
    href: data.goal ? `/dashboard/mentee/goals/${data.goal.id}` : '/dashboard/mentee/goals/new',
    icon: RiFlagLine,
  }
  const learnerTiles: StatTile[] = [
    milestoneTile,
    {
      id: 'goals',
      label: copy.stats.goals,
      value: String(data.goalCount),
      hint: copy.stats.goalsHint,
      href: '/dashboard/mentee/goals',
      icon: RiFocus2Line,
    },
    {
      id: 'mentors',
      label: copy.stats.mentors,
      value: String(mentors),
      hint: copy.stats.mentorsHint,
      href: '/dashboard/collaborations',
      icon: RiUserStarLine,
    },
    {
      id: 'requests-sent',
      label: copy.stats.requestsSent,
      value: String(requestsSent),
      hint: copy.stats.requestsSentHint,
      href: '/dashboard/collaborations',
      icon: RiSendPlaneLine,
    },
  ]
  const tiles: StatTile[] = (
    data.isMentor ? (data.isMentee ? [...mentorTiles.slice(0, 3), milestoneTile] : mentorTiles) : learnerTiles
  ).map((tile, index) => (index === 0 ? { ...tile, tint: data.isMentor ? 'sky' : 'lime' } : tile))

  /* --------------------------------- Up next -------------------------------- */

  // One action, chosen by what is still missing before a first session can happen
  let upNextBody: string
  let upNextAction: React.ReactNode
  if (data.isMentor) {
    if (activeOffers === 0) {
      upNextBody = copy.upNext.mentorNoOffer
      upNextAction = (
        <Link href="/dashboard/mentor/offers" className={buttonClass('primary', 'sm')}>
          {copy.upNext.addOffer}
        </Link>
      )
    } else if (!data.publicHandle) {
      upNextBody = copy.upNext.mentorNoHandle
      upNextAction = (
        <Link href="/dashboard/profile#onelink" className={buttonClass('primary', 'sm')}>
          {copy.upNext.claimLink}
        </Link>
      )
    } else {
      upNextBody = copy.upNext.mentorReady
      upNextAction = (
        <button type="button" onClick={copyOneLink} className={buttonClass('primary', 'sm')}>
          {copyState === 'copied' ? (
            <RiCheckLine className="size-4" aria-hidden />
          ) : (
            <RiFileCopyLine className="size-4" aria-hidden />
          )}
          {copyState === 'copied' ? copy.upNext.copied : copy.upNext.copyLink}
        </button>
      )
    }
  } else if (data.goal) {
    upNextBody = copy.upNext.menteeHasGoal
    upNextAction = (
      <Link href="/dashboard/mentee/goals" className={buttonClass('primary', 'sm')}>
        {copy.upNext.viewGoals}
      </Link>
    )
  } else {
    upNextBody = copy.upNext.menteeNoGoal
    upNextAction = (
      <Link href="/dashboard/mentee/goals/new" className={buttonClass('primary', 'sm')}>
        {copy.upNext.startGoal}
      </Link>
    )
  }
  const upNextStatus =
    copyState === 'copied' ? copy.upNext.copied : copyState === 'failed' ? copy.oneLink.copyFailed : ''

  const pill = 'inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-ms-label-s'

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-6 lg:gap-8">
        {/* Who you are here, and the one sentence that says where things stand */}
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {data.isMentor && (
              <span className={`${pill} bg-ms-sky text-ms-on-tint`}>
                <RiUserStarLine className="size-4" aria-hidden />
                {copy.roleMentor}
              </span>
            )}
            {data.isMentee && (
              <span className={`${pill} bg-ms-lime text-ms-on-tint`}>
                <RiSeedlingLine className="size-4" aria-hidden />
                {copy.roleLearner}
              </span>
            )}
            {data.orgName && (
              <span className={`${pill} max-w-full bg-ms-surface-200 text-ms-ink`}>
                <RiBuilding2Line className="size-4 shrink-0" aria-hidden />
                <span className="truncate">{data.orgName}</span>
              </span>
            )}
          </div>
          <div>
            <h1 className="text-ms-display-m text-ms-ink lg:text-ms-display-l">
              {setupMode ? copy.welcome(data.firstName) : copy.welcomeBack(data.firstName)}
            </h1>
            <p className="mt-2 max-w-2xl text-ms-body-l text-ms-ink-muted">{statusLine}</p>
          </div>
        </header>

        {/* Setup: open as a full card, or one slim row after "Hide for now" */}
        <AnimatePresence initial={false} mode="popLayout">
          {setupMode ? (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <SetupCard ref={setupHeadingRef} items={items} copy={copy} onHide={hide} />
            </motion.div>
          ) : (
            <motion.div
              key="home"
              className="flex flex-col gap-6"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {openSteps > 0 && <SetupResumeRow ref={resumeButtonRef} items={items} copy={copy} onShow={show} />}
              <StatTiles tiles={tiles} />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-wrap gap-6">
          {/* What is coming, and who is waiting on you */}
          <div className="flex min-w-0 flex-[999_1_460px] flex-col gap-8">
            <section aria-labelledby="up-next-heading" className="flex flex-col gap-3">
              <SectionHeading id="up-next-heading" title={copy.upNext.title} />
              {data.nextSession ? (
                <article className="flex flex-col items-start gap-3 rounded-ms-lg border border-ms-line bg-ms-surface-000 p-5">
                  <time className="text-ms-title" dateTime={data.nextSession.at}>
                    {new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(data.nextSession.at))} UTC
                  </time>
                  {data.nextSession.question && <p className="text-ms-body">{data.nextSession.question}</p>}
                  <Link href={`/focuses/${data.nextSession.id}`} className={buttonClass('secondary', 'sm')}>
                    {locale === 'ar' ? 'تفاصيل الجلسة' : 'Session details'}
                  </Link>
                  {data.nextSession.url?.startsWith('https://') && <a className="break-all underline" href={data.nextSession.url} target="_blank" rel="noreferrer">{data.nextSession.url}</a>}
                </article>
              ) : <UpNextEmpty
                title={copy.upNext.emptyTitle}
                body={upNextBody}
                action={upNextAction}
                status={upNextStatus}
              />}
            </section>

            {data.isMentor && (
              <section aria-labelledby="requests-heading" className="flex flex-col gap-3">
                <SectionHeading
                  id="requests-heading"
                  title={copy.requests.title}
                  action={
                    data.collaborations.length > 0
                      ? { label: copy.requests.seeAll, href: '/dashboard/collaborations' }
                      : undefined
                  }
                />
                {requestsWaiting.length > 0 ? (
                  <CollaborationList
                    items={requestsWaiting.slice(0, 4)}
                    copy={copy}
                    emphasis
                    labelledBy="requests-heading"
                  />
                ) : (
                  <RequestsEmpty copy={copy} />
                )}
              </section>
            )}

            {otherPeople.length > 0 && (
              <section aria-labelledby="people-heading" className="flex flex-col gap-3">
                <SectionHeading
                  id="people-heading"
                  title={data.isMentor ? copy.people.mentorTitle : copy.people.menteeTitle}
                  action={
                    data.isMentor ? undefined : { label: copy.requests.seeAll, href: '/dashboard/collaborations' }
                  }
                />
                <CollaborationList items={otherPeople.slice(0, 5)} copy={copy} labelledBy="people-heading" />
              </section>
            )}

            <StreakCard
              weeks={streakWeeks}
              rule={data.isMentor ? copy.streak.mentorRule : copy.streak.menteeRule}
              copy={copy}
            />
          </div>

          {/* Your own things: link, offers, goal */}
          <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-4">
            {data.isMentor && (
              <>
                <OneLinkCard handle={data.publicHandle} profileId={data.profileId} copy={copy} />
                <BookableCard offers={data.offers} availability={data.availability} copy={copy} locale={locale} />
              </>
            )}
            {data.isMentee && <GoalCard goal={data.goal} copy={copy} />}
            {!data.isMentor && <BecomeMentorCard copy={copy} />}
          </aside>
        </div>
      </div>
    </MotionConfig>
  )
}
