import type { ReactNode } from 'react'
import { cx } from '@/utils/cx'

/**
 * Small shared pieces for the dashboard home, following the Mentorshape UI kit:
 * pill buttons, eyebrow labels, hairline cards and initials avatars.
 */

export type ButtonVariant =
  | 'primary' // main action on page surfaces
  | 'accent' // the one ember action per screen
  | 'secondary' // outlined, on page surfaces
  | 'ghost'
  | 'onTint' // main action on sky / lime / blush fills
  | 'onTintOutline'
  | 'onMidnightGhost'

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-ms-action text-ms-on-action hover:shadow-[0_0_0_4px_var(--color-ms-surface-200)]',
  accent: 'bg-ms-ember text-ms-on-ember hover:shadow-[0_0_0_4px_var(--color-ms-midnight-700)]',
  secondary:
    'text-ms-ink shadow-[inset_0_0_0_1.5px_var(--color-ms-line-strong)] hover:bg-ms-surface-200',
  ghost: 'text-ms-ink hover:bg-ms-surface-200',
  onTint: 'bg-ms-midnight text-ms-on-midnight hover:bg-ms-midnight-700',
  onTintOutline:
    'text-ms-on-tint shadow-[inset_0_0_0_1.5px_var(--color-ms-midnight)] hover:bg-ms-midnight/10',
  onMidnightGhost: 'text-ms-on-midnight/80 hover:bg-ms-midnight-700 hover:text-ms-on-midnight',
}

const BUTTON_SIZES = {
  md: 'gap-2 px-5 py-3 text-ms-label',
  sm: 'gap-1.5 px-3.5 py-2 text-ms-label-s',
} as const

/** Classes for a pill button. Use on a `<button>` or a `<Link>`. */
export function buttonClass(variant: ButtonVariant = 'primary', size: keyof typeof BUTTON_SIZES = 'sm', className?: string) {
  return cx(
    'inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full transition-[box-shadow,background-color,color] duration-150',
    'focus-visible:outline-2 focus-visible:outline-offset-2',
    variant === 'accent' || variant === 'onMidnightGhost'
      ? 'focus-visible:outline-ms-on-midnight'
      : variant === 'onTint' || variant === 'onTintOutline'
        ? 'focus-visible:outline-ms-midnight'
        : 'focus-visible:outline-ms-focus',
    BUTTON_SIZES[size],
    BUTTON_VARIANTS[variant],
    className
  )
}

/** Hairline drawn inside the box, so it never changes the card's size. */
export const HAIRLINE = 'shadow-[inset_0_0_0_1px_var(--color-ms-line)]'

/** Focus ring for links and rows on page surfaces. */
export const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ms-focus'

export function Eyebrow({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <p id={id} className={cx('text-ms-eyebrow uppercase', className)}>
      {children}
    </p>
  )
}

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = Array.from(parts[0])[0] ?? ''
  const last = parts.length > 1 ? (Array.from(parts[parts.length - 1])[0] ?? '') : ''
  return (first + last).toUpperCase()
}

/** Round avatar with initials; the photo covers them when one exists. */
export function PersonAvatar({
  name,
  src,
  tone = 'mentee',
}: {
  name: string
  src?: string | null
  tone?: 'mentor' | 'mentee'
}) {
  return (
    <span
      className={cx(
        'relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-ms-label text-ms-on-tint',
        tone === 'mentor' ? 'bg-ms-sky' : 'bg-ms-lime'
      )}
      aria-hidden
    >
      {initialsOf(name)}
      {src ? (
        // Plain <img>: avatars come from any host, and a broken one simply leaves the initials visible
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
      ) : null}
    </span>
  )
}
