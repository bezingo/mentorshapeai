'use client'

import Link from 'next/link'
import { RiAddLine, RiArrowRightLine, RiFlagLine, RiTimeLine } from '@remixicon/react'
import { useI18n } from '@/lib/i18n'
import { cx } from '@/utils/cx'
import { getPagesCopy } from '../pages-copy'
import { EmptyPanel, LoadErrorPanel, PageHeader, PageShell, Panel, StatusChip } from '../page-kit'
import { buttonClass, FOCUS_RING } from '../ui'

export interface GoalListItem {
  id: string
  title: string
  description: string | null
  status: string | null
  durationDays: number | null
}

const NEW_GOAL_HREF = '/dashboard/mentee/goals/new'

/** The learner's list of goals. Empty, it explains what a goal is and offers the one step that starts it. */
export function GoalsView({ goals, failed = false }: { goals: GoalListItem[]; failed?: boolean }) {
  const { locale } = useI18n()
  const copy = getPagesCopy(locale)
  const c = copy.goals
  const hasGoals = goals.length > 0

  return (
    <PageShell>
      <PageHeader
        title={c.title}
        description={c.description}
        actions={
          hasGoals ? (
            <Link href={NEW_GOAL_HREF} className={buttonClass('accent', 'md')}>
              <RiAddLine className="size-4" aria-hidden />
              {c.newGoal}
            </Link>
          ) : null
        }
      />

      {failed ? (
        <LoadErrorPanel
          title={c.errorTitle}
          body={c.errorBody}
          actions={
            <Link href="/dashboard/mentee/goals" className={buttonClass('primary', 'md')}>
              {copy.common.tryAgain}
            </Link>
          }
        />
      ) : !hasGoals ? (
        <EmptyPanel
          icon={RiFlagLine}
          tint="lime"
          title={c.emptyTitle}
          body={c.emptyBody}
          actions={
            <Link href={NEW_GOAL_HREF} className={buttonClass('accent', 'md')}>
              <RiAddLine className="size-4" aria-hidden />
              {c.emptyCta}
            </Link>
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal) => (
            <Panel as="li" key={goal.id} className="relative flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 text-ms-title text-ms-ink">
                  <Link
                    href={`/dashboard/mentee/goals/${goal.id}`}
                    aria-label={c.openGoal(goal.title)}
                    className={cx('rounded-ms-sm after:absolute after:inset-0 after:rounded-ms-lg', FOCUS_RING)}
                  >
                    {goal.title}
                  </Link>
                </h2>
                {goal.status ? (
                  <StatusChip tone={goal.status === 'completed' ? 'lime' : goal.status === 'active' ? 'sky' : 'neutral'}>
                    {c.status[goal.status] ?? goal.status}
                  </StatusChip>
                ) : null}
              </div>
              {goal.description ? (
                <p className="line-clamp-2 text-ms-body-s text-ms-ink-muted">{goal.description}</p>
              ) : null}
              <div className="mt-auto flex items-center justify-between gap-3 pt-1 text-ms-label-s text-ms-ink-muted">
                {goal.durationDays ? (
                  <span className="inline-flex items-center gap-1.5">
                    <RiTimeLine className="size-4" aria-hidden />
                    {c.days(goal.durationDays)}
                  </span>
                ) : (
                  <span />
                )}
                <RiArrowRightLine className="size-4 text-ms-ink rtl:-scale-x-100" aria-hidden />
              </div>
            </Panel>
          ))}
        </ul>
      )}
    </PageShell>
  )
}
