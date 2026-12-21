'use client'

import Link from 'next/link'
import { RiArrowLeftDownLine, RiGroupLine, RiInboxLine, RiUserLine } from '@remixicon/react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CollaborationCard, type Collaboration } from '@/components/collaborations/CollaborationCard'
import { MentorRequestsList } from '@/components/collaborations/MentorRequestsList'
import { useI18n } from '@/lib/i18n'
import { cx } from '@/utils/cx'
import { getPagesCopy, type PagesCopy } from '../pages-copy'
import { EmptyPanel, LoadErrorPanel, PageHeader, PageShell, SkeletonPanels } from '../page-kit'
import { FOCUS_RING, buttonClass } from '../ui'

export type CollaborationsState =
  | { kind: 'loading' }
  | { kind: 'failed' }
  | { kind: 'no-profile' }
  | {
      kind: 'ready'
      collaborations: Collaboration[]
      isLearner?: boolean
      isMentor: boolean
      publicHandle: string | null
      hasUniversity: boolean
    }

// The open tab's panel can take keyboard focus, so it needs a visible ring like every other stop.
const TAB_PANEL = cx(FOCUS_RING, 'rounded-ms-lg focus-visible:outline-solid focus-visible:outline-offset-4')
const TAB_LIST = 'h-auto max-w-full justify-start gap-1 overflow-x-auto rounded-full bg-ms-surface-200 p-1'
const TAB_TRIGGER = cx(
  'h-9 flex-none cursor-pointer gap-2 rounded-full border-0 px-4 text-ms-label-s text-ms-ink-muted shadow-none',
  'data-[state=active]:bg-ms-surface-000 data-[state=active]:text-ms-ink data-[state=active]:shadow-none',
  'dark:data-[state=active]:bg-ms-surface-000 dark:data-[state=active]:text-ms-ink',
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ms-focus'
)

function Count({ value, strong = false }: { value: number; strong?: boolean }) {
  if (value === 0) return null
  return (
    <span
      className={cx(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-ms-label-s tabular-nums',
        strong ? 'bg-ms-ember text-ms-on-ember' : 'bg-ms-surface-200 text-ms-ink'
      )}
    >
      {value}
    </span>
  )
}

function CardGrid({ items }: { items: Collaboration[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((collaboration) => (
        <CollaborationCard key={collaboration.id} collaboration={collaboration} />
      ))}
    </div>
  )
}

/** Everyone the person works with. One list for learners, filters for people who also mentor. */
export function CollaborationsView({ state }: { state: CollaborationsState }) {
  const { locale } = useI18n()
  const copy = getPagesCopy(locale)
  const c = copy.collaborations

  return (
    <PageShell>
      <PageHeader title={c.title} description={c.description} />
      {state.kind === 'ready' && state.isLearner && (
        <Link href="/dashboard/collaborations/request" className={buttonClass('primary', 'md', 'self-start')}>
          {locale === 'ar' ? 'اطلب جلسة مجانية' : 'Request a free session'}
        </Link>
      )}
      <Body state={state} copy={copy} />
    </PageShell>
  )
}

function Body({ state, copy }: { state: CollaborationsState; copy: PagesCopy }) {
  const c = copy.collaborations
  if (state.kind === 'loading') return <SkeletonPanels label={copy.common.loading} />

  if (state.kind === 'failed') {
    return (
      <LoadErrorPanel
        title={c.errorTitle}
        body={c.errorBody}
        actions={
          <Link href="/dashboard/collaborations" className={buttonClass('primary', 'md')}>
            {copy.common.tryAgain}
          </Link>
        }
      />
    )
  }

  if (state.kind === 'no-profile') {
    return (
      <EmptyPanel
        icon={RiUserLine}
        title={c.noProfileTitle}
        body={c.noProfileBody}
        actions={
          <Link href="/dashboard/profile" className={buttonClass('primary', 'md')}>
            {c.completeProfile}
          </Link>
        }
      />
    )
  }

  const { collaborations, isMentor, publicHandle, hasUniversity } = state
  const asMentor = collaborations.filter((item) => item.user_role === 'mentor')
  const asLearner = collaborations.filter((item) => item.user_role === 'mentee')
  const requests = asMentor.filter((item) => item.status === 'pending')
  const active = collaborations.filter((item) => item.status === 'active' || item.status === 'accepted')
  const others = collaborations.filter((item) => item.status !== 'active' && item.status !== 'accepted')

  if (collaborations.length === 0) {
    return isMentor ? (
      <EmptyPanel
        icon={RiGroupLine}
        tint="sky"
        title={c.emptyTitle}
        body={c.emptyBodyMentor}
        actions={
          publicHandle ? (
            <Link href={`/m/${publicHandle}`} className={buttonClass('primary', 'md')}>
              {c.openLink}
            </Link>
          ) : (
            <Link href="/dashboard/profile#onelink" className={buttonClass('accent', 'md')}>
              {c.claimLink}
            </Link>
          )
        }
      />
    ) : (
      <EmptyPanel
        icon={RiGroupLine}
        tint="lime"
        title={c.emptyTitle}
        body={c.emptyBodyLearner}
        actions={
          <>
            {hasUniversity ? null : (
              <Link href="/dashboard/settings/university" className={buttonClass('primary', 'md')}>
                {c.addUniversity}
              </Link>
            )}
            <Link
              href="/dashboard/mentee/goals/new"
              className={buttonClass(hasUniversity ? 'primary' : 'secondary', 'md')}
            >
              {c.createGoal}
            </Link>
          </>
        }
      />
    )
  }

  const allList = (
    <div className="flex flex-col gap-6">
      {active.length > 0 ? (
        <section className="flex flex-col gap-3" aria-labelledby="collab-active">
          <h2 id="collab-active" className="flex items-center gap-2 text-ms-title text-ms-ink">
            {c.activeHeading}
            <Count value={active.length} />
          </h2>
          <CardGrid items={active} />
        </section>
      ) : null}
      {others.length > 0 ? (
        <section className="flex flex-col gap-3" aria-labelledby="collab-others">
          {active.length > 0 ? (
            <h2 id="collab-others" className="text-ms-title text-ms-ink">
              {c.otherHeading}
            </h2>
          ) : (
            <h2 id="collab-others" className="sr-only">
              {c.tabAll}
            </h2>
          )}
          <CardGrid items={others} />
        </section>
      ) : null}
    </div>
  )

  // A learner has one list, so filters would only repeat it.
  if (!isMentor) return allList

  return (
    <Tabs defaultValue={requests.length > 0 ? 'requests' : 'all'} className="gap-5">
      <TabsList aria-label={c.tabsLabel} className={TAB_LIST}>
        <TabsTrigger value="all" className={TAB_TRIGGER}>
          {c.tabAll}
          <Count value={collaborations.length} />
        </TabsTrigger>
        <TabsTrigger value="requests" className={TAB_TRIGGER}>
          {c.tabRequests}
          <Count value={requests.length} strong />
        </TabsTrigger>
        <TabsTrigger value="as-mentor" className={TAB_TRIGGER}>
          {c.tabAsMentor}
          <Count value={asMentor.length} />
        </TabsTrigger>
        {asLearner.length > 0 ? (
          <TabsTrigger value="as-learner" className={TAB_TRIGGER}>
            {c.tabAsLearner}
            <Count value={asLearner.length} />
          </TabsTrigger>
        ) : null}
      </TabsList>

      <TabsContent value="all" className={TAB_PANEL}>{allList}</TabsContent>

      <TabsContent value="requests" className={TAB_PANEL}>
        {requests.length === 0 ? (
          <EmptyPanel icon={RiInboxLine} title={c.requestsEmptyTitle} body={c.requestsEmptyBody} />
        ) : (
          <MentorRequestsList requests={requests} />
        )}
      </TabsContent>

      <TabsContent value="as-mentor" className={TAB_PANEL}>
        {asMentor.length === 0 ? (
          <EmptyPanel icon={RiArrowLeftDownLine} title={c.asMentorEmptyTitle} body={c.asMentorEmptyBody} />
        ) : (
          <CardGrid items={asMentor} />
        )}
      </TabsContent>

      {asLearner.length > 0 ? (
        <TabsContent value="as-learner" className={TAB_PANEL}>
          <CardGrid items={asLearner} />
        </TabsContent>
      ) : null}
    </Tabs>
  )
}
