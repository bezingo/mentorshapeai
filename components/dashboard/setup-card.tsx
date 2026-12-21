'use client'

import Link from 'next/link'
import { forwardRef } from 'react'
import { motion } from 'motion/react'
import { RiArrowRightLine, RiArrowRightSLine, RiCheckLine } from '@remixicon/react'
import { cx } from '@/utils/cx'
import type { DashboardCopy } from './dashboard-copy'
import type { SetupItemId } from './types'
import { buttonClass } from './ui'

/** A setup step with its words already resolved for the role and language. */
export interface ResolvedSetupItem {
  id: SetupItemId
  href: string
  done: boolean
  title: string
  sub: string
  cta: string
}

const ARCH_HEIGHTS = ['40%', '52%', '64%', '76%', '88%', '100%']

/** One arch per step, growing like the Ascent mark: lime = done, ember = next, dim = to do. */
function Arches({
  items,
  currentId,
  className,
  animate = true,
}: {
  items: ResolvedSetupItem[]
  currentId: SetupItemId | null
  className?: string
  animate?: boolean
}) {
  return (
    <div
      className={cx('grid items-end gap-1', className)}
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      aria-hidden
    >
      {items.map((item, index) => (
        <motion.span
          key={item.id}
          initial={animate ? { scaleY: 0 } : false}
          animate={{ scaleY: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26, delay: 0.05 * index }}
          style={{
            height: ARCH_HEIGHTS[Math.min(index, ARCH_HEIGHTS.length - 1)],
            transformOrigin: 'bottom',
          }}
          className={cx(
            'rounded-b-[4px] rounded-t-full',
            item.done ? 'bg-ms-lime' : item.id === currentId ? 'bg-ms-ember' : 'bg-ms-midnight-700'
          )}
        />
      ))}
    </div>
  )
}

interface SetupCardProps {
  items: ResolvedSetupItem[]
  copy: DashboardCopy
  onHide: () => void
}

/**
 * First-time setup (flow 25). The left side answers "what do I do next?" with one
 * ember button; the right side lists every step, and every row is a link with a
 * visible action so nothing reads as unfinished.
 */
export const SetupCard = forwardRef<HTMLHeadingElement, SetupCardProps>(function SetupCard(
  { items, copy, onHide },
  headingRef
) {
  const doneCount = items.filter((item) => item.done).length
  const current = items.find((item) => !item.done) ?? null

  return (
    <section
      aria-labelledby="setup-heading"
      className="rounded-ms-lg bg-ms-midnight p-5 text-ms-on-midnight sm:p-6"
    >
      <div className="flex flex-wrap gap-x-8 gap-y-6">
        {/* Progress and the single next action */}
        <div className="flex min-w-0 flex-[1_1_260px] flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            <h2
              id="setup-heading"
              ref={headingRef}
              tabIndex={-1}
              className="text-ms-eyebrow uppercase text-ms-on-midnight/80 outline-none"
            >
              {copy.setup.eyebrow}
            </h2>

            <p className="flex items-baseline gap-1 font-mono font-medium" dir="ltr">
              <span className="sr-only">{copy.setup.progressLabel(doneCount, items.length)}</span>
              <span aria-hidden className="text-[64px] leading-[56px] tracking-[-0.02em]">
                {doneCount}
              </span>
              <span aria-hidden className="text-[28px] leading-none text-ms-on-midnight/60">
                /{items.length}
              </span>
            </p>

            {current && (
              <div className="flex flex-col items-start gap-3">
                <div>
                  <p className="text-ms-body-s text-ms-on-midnight/70">{copy.setup.next}</p>
                  <p className="text-ms-title">{current.title}</p>
                  <p className="mt-1 text-ms-body text-ms-on-midnight/80">{current.sub}</p>
                </div>
                <Link href={current.href} className={buttonClass('accent', 'md')}>
                  {current.cta}
                  <RiArrowRightLine className="size-[18px] rtl:rotate-180" aria-hidden />
                </Link>
              </div>
            )}
          </div>

          <Arches items={items} currentId={current?.id ?? null} className="h-[72px]" />
        </div>

        {/* Every step, each one a link */}
        <div className="flex min-w-0 flex-[2_1_420px] flex-col gap-3">
          <ol className="flex flex-col gap-1.5">
            {items.map((item, index) => {
              const isCurrent = item.id === current?.id
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={cx(
                      'group flex items-center gap-3 rounded-ms-sm px-3 py-2.5 transition-colors duration-150',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ms-on-midnight',
                      isCurrent ? 'bg-ms-midnight-700' : 'hover:bg-ms-midnight-700/60'
                    )}
                  >
                    <span
                      className={cx(
                        'flex size-[26px] shrink-0 items-center justify-center rounded-full font-mono text-ms-mono',
                        item.done
                          ? 'bg-ms-lime text-ms-on-tint'
                          : isCurrent
                            ? 'bg-ms-ember text-ms-on-ember'
                            : 'bg-ms-midnight-700 text-ms-on-midnight/80 group-hover:bg-ms-midnight'
                      )}
                      aria-hidden
                    >
                      {item.done ? <RiCheckLine className="size-4" /> : index + 1}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-ms-label">{item.title}</span>
                      <span className="block truncate text-ms-body-s text-ms-on-midnight/75">{item.sub}</span>
                    </span>

                    <span
                      className={cx(
                        'flex shrink-0 items-center gap-0.5 text-ms-label-s',
                        item.done
                          ? 'text-ms-on-midnight/60'
                          : isCurrent
                            ? 'text-ms-on-midnight'
                            : 'text-ms-on-midnight/80 group-hover:text-ms-on-midnight'
                      )}
                    >
                      {item.done ? copy.setup.done : copy.setup.start}
                      <RiArrowRightSLine className="size-[18px] rtl:rotate-180" aria-hidden />
                    </span>
                  </Link>
                </li>
              )
            })}
          </ol>

          <button type="button" onClick={onHide} className={buttonClass('onMidnightGhost', 'sm', 'self-end')}>
            {copy.setup.hide}
          </button>
        </div>
      </div>
    </section>
  )
})

interface SetupResumeRowProps {
  items: ResolvedSetupItem[]
  copy: DashboardCopy
  onShow: () => void
}

/** Slim reminder shown after the checklist was hidden with steps still open. */
export const SetupResumeRow = forwardRef<HTMLButtonElement, SetupResumeRowProps>(function SetupResumeRow(
  { items, copy, onShow },
  showRef
) {
  const current = items.find((item) => !item.done)
  if (!current) return null
  const left = items.filter((item) => !item.done).length

  return (
    <section
      aria-label={copy.setup.eyebrow}
      className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-ms-lg bg-ms-midnight px-5 py-4 text-ms-on-midnight"
    >
      <Arches items={items} currentId={current.id} className="h-9 w-16 shrink-0" animate={false} />
      <div className="min-w-0 flex-[1_1_220px]">
        <p className="text-ms-label">{copy.setup.resumeTitle(left)}</p>
        <p className="truncate text-ms-body-s text-ms-on-midnight/75">{copy.setup.resumeNext(current.title)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button ref={showRef} type="button" onClick={onShow} className={buttonClass('onMidnightGhost', 'sm')}>
          {copy.setup.resume}
        </button>
        <Link href={current.href} className={buttonClass('accent', 'sm')}>
          {current.cta}
          <RiArrowRightLine className="size-4 rtl:rotate-180" aria-hidden />
        </Link>
      </div>
    </section>
  )
})
