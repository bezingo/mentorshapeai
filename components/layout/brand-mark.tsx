import { cx } from '@/utils/cx'

interface BrandMarkProps {
  /** `ink` follows the page text colour (flips in dark mode); `reverse` sits on midnight. */
  tone?: 'ink' | 'reverse'
  /** Height of the Ascent mark in px. The wordmark scales with it. */
  height?: number
  wordmark?: boolean
  className?: string
}

/**
 * Mentorshape Ascent mark (two arches and the ember spark) plus wordmark,
 * drawn with colour tokens so it stays visible in light and dark themes.
 */
export function BrandMark({ tone = 'ink', height = 28, wordmark = true, className }: BrandMarkProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-2',
        tone === 'reverse' ? 'text-ms-on-midnight' : 'text-ms-ink',
        className
      )}
    >
      <svg viewBox="0 0 48 48" width={height} height={height} className="shrink-0" aria-hidden>
        <path
          className="fill-current"
          d="M6 44V30a11 11 0 0 1 22 0v14h-8V30a3 3 0 0 0-6 0v14zM20 44V17a11 11 0 0 1 22 0v27h-8V17a3 3 0 0 0-6 0v27z"
        />
        <circle className="fill-ms-ember" cx="12" cy="9.5" r="4.5" />
      </svg>
      {wordmark && (
        <span
          className="font-semibold leading-none tracking-[-0.03em]"
          style={{ fontSize: Math.round(height * 0.78) }}
        >
          mentorshape
        </span>
      )}
    </span>
  )
}
