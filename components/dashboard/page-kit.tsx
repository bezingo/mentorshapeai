import type { ReactNode } from 'react'
import { RiErrorWarningLine } from '@remixicon/react'
import { cx } from '@/utils/cx'
import { Eyebrow, HAIRLINE } from './ui'

/**
 * Shared frame for every page behind the dashboard menu, so each one opens the
 * same way as the home: one title, one line that says what the page is for,
 * the page's main action, then content in hairline cards.
 */

/** Page column. Same width and rhythm as the dashboard home. */
export function PageShell({
  children,
  width = 'wide',
  className,
}: {
  children: ReactNode
  /** `wide` for lists and grids, `reading` for forms and settings. */
  width?: 'wide' | 'reading'
  className?: string
}) {
  return (
    <div
      className={cx(
        'mx-auto flex w-full flex-col gap-6 lg:gap-8',
        width === 'wide' ? 'max-w-[1240px]' : 'max-w-[840px]',
        className
      )}
    >
      {children}
    </div>
  )
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  /** The page's main action. Sits beside the title on wide screens, below it on phones. */
  actions?: ReactNode
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 flex-col gap-2">
        {eyebrow ? <Eyebrow className="text-ms-ink-muted">{eyebrow}</Eyebrow> : null}
        <h1 className="text-ms-display-m text-ms-ink">{title}</h1>
        {description ? <p className="max-w-[62ch] text-ms-body text-ms-ink-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}

/** Hairline card. The same surface the home uses. */
export function Panel({
  children,
  className,
  as: Tag = 'section',
  ...rest
}: {
  children: ReactNode
  className?: string
  as?: 'section' | 'div' | 'article' | 'li'
  id?: string
  'aria-labelledby'?: string
  'aria-label'?: string
}) {
  return (
    <Tag className={cx('rounded-ms-lg bg-ms-surface-000 p-5 sm:p-6', HAIRLINE, className)} {...rest}>
      {children}
    </Tag>
  )
}

type Tint = 'sky' | 'lime' | 'blush' | 'neutral'

const TINTS: Record<Tint, string> = {
  sky: 'bg-ms-sky text-ms-on-tint',
  lime: 'bg-ms-lime text-ms-on-tint',
  blush: 'bg-ms-blush text-ms-on-tint',
  neutral: 'bg-ms-surface-200 text-ms-ink',
}

/** Round icon badge used at the top of empty and status panels. */
export function IconBadge({
  icon: Icon,
  tint = 'neutral',
  size = 'md',
}: {
  icon: React.ComponentType<{ className?: string }>
  tint?: Tint
  size?: 'sm' | 'md'
}) {
  return (
    <span
      className={cx(
        'flex shrink-0 items-center justify-center rounded-full',
        size === 'md' ? 'size-12' : 'size-10',
        TINTS[tint]
      )}
      aria-hidden
    >
      <Icon className={size === 'md' ? 'size-6' : 'size-5'} />
    </span>
  )
}

/**
 * What a page shows when there is nothing yet: why it is empty and the one
 * step that fills it.
 */
export function EmptyPanel({
  icon,
  tint = 'neutral',
  title,
  body,
  actions,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>
  tint?: Tint
  title: ReactNode
  body?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <Panel as="div" className={cx('flex flex-col items-start gap-4 sm:p-8', className)}>
      <IconBadge icon={icon} tint={tint} />
      <div className="flex flex-col gap-1.5">
        <h2 className="text-ms-title text-ms-ink">{title}</h2>
        {body ? <p className="max-w-[56ch] text-ms-body text-ms-ink-muted">{body}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </Panel>
  )
}

/**
 * What a page shows when its data could not be loaded. Says so plainly and
 * offers a retry, instead of looking like an empty account.
 */
export function LoadErrorPanel({
  title,
  body,
  actions,
  className,
}: {
  title: ReactNode
  body?: ReactNode
  /** Usually a "Try again" button. */
  actions?: ReactNode
  className?: string
}) {
  return (
    <Panel as="div" className={cx('flex flex-col items-start gap-4 sm:p-8', className)}>
      <span
        className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ms-surface-200 text-ms-danger"
        aria-hidden
      >
        <RiErrorWarningLine className="size-6" />
      </span>
      <div className="flex flex-col gap-1.5" role="alert">
        <h2 className="text-ms-title text-ms-ink">{title}</h2>
        {body ? <p className="max-w-[56ch] text-ms-body text-ms-ink-muted">{body}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </Panel>
  )
}

/** Small rounded label for a status or a count. */
export function StatusChip({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: Tint | 'success' | 'warning'
  className?: string
}) {
  const toneClass =
    tone === 'success'
      ? 'bg-ms-surface-200 text-ms-success'
      : tone === 'warning'
        ? 'bg-ms-surface-200 text-ms-warning'
        : TINTS[tone]
  return (
    <span
      className={cx(
        'inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-ms-label-s',
        toneClass,
        className
      )}
    >
      {children}
    </span>
  )
}

/** Placeholder rows while a list loads. */
export function SkeletonPanels({ count = 3, label }: { count?: number; label: string }) {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label={label}>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className={cx('flex items-center gap-4 rounded-ms-lg bg-ms-surface-000 p-5 sm:p-6', HAIRLINE)}
          aria-hidden
        >
          <span className="size-11 shrink-0 animate-pulse rounded-full bg-ms-surface-200 motion-reduce:animate-none" />
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="h-4 w-2/5 animate-pulse rounded-full bg-ms-surface-200 motion-reduce:animate-none" />
            <span className="h-3 w-3/5 animate-pulse rounded-full bg-ms-surface-200 motion-reduce:animate-none" />
          </span>
        </div>
      ))}
    </div>
  )
}
