'use client'

import Link from 'next/link'

interface AscentLogoProps {
  tone?: 'default' | 'reverse'
  height?: number
  href?: string
}

/**
 * Official Mentorshape Ascent mark + lowercase wordmark.
 */
export function AscentLogo({ tone = 'default', height = 28, href }: AscentLogoProps) {
  const isReverse = tone === 'reverse'
  const archColor = isReverse ? '#ffffff' : '#1a1550'
  const textColor = isReverse ? '#ffffff' : '#1a1550'

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={height}
        height={height}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
      >
        <path
          fill={archColor}
          d="M6 44V30a11 11 0 0 1 22 0v14h-8V30a3 3 0 0 0-6 0v14zM20 44V17a11 11 0 0 1 22 0v27h-8V17a3 3 0 0 0-6 0v27z"
        />
        <circle fill="#ff5122" cx="12" cy="9.5" r="4.5" />
      </svg>
      <span
        style={{ color: textColor }}
        className="font-semibold tracking-[-0.03em] text-[22px] leading-none"
      >
        mentorshape
      </span>
    </span>
  )

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff5122] rounded-lg">
        {content}
      </Link>
    )
  }

  return content
}
