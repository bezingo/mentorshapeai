'use client'

import { useEffect, useState } from 'react'
import { RiCalendarCheckLine, RiCalendarLine, RiCheckLine, RiLoader4Line } from '@remixicon/react'
import { buttonClass } from '@/components/dashboard/ui'
import { IconBadge, Panel } from '@/components/dashboard/page-kit'
import { getPagesCopy } from '@/components/dashboard/pages-copy'
import { useI18n } from '@/lib/i18n'
import { cx } from '@/utils/cx'

/**
 * Google Calendar icon SVG component
 */
function GoogleCalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M18.316 6.168H5.684a.516.516 0 0 0-.516.516v11.632c0 .285.231.516.516.516h12.632a.516.516 0 0 0 .516-.516V6.684a.516.516 0 0 0-.516-.516Z"
        fill="#fff"
      />
      <path
        d="M18.316 5.168H5.684A1.516 1.516 0 0 0 4.168 6.684v11.632a1.516 1.516 0 0 0 1.516 1.516h12.632a1.516 1.516 0 0 0 1.516-1.516V6.684a1.516 1.516 0 0 0-1.516-1.516Z"
        stroke="#4285F4"
        strokeWidth="1"
        fill="none"
      />
      <path d="M7.5 10.5h2v2h-2v-2Z" fill="#EA4335" />
      <path d="M11 10.5h2v2h-2v-2Z" fill="#FBBC04" />
      <path d="M14.5 10.5h2v2h-2v-2Z" fill="#34A853" />
      <path d="M7.5 14h2v2h-2v-2Z" fill="#4285F4" />
      <path d="M11 14h2v2h-2v-2Z" fill="#EA4335" />
      <path d="M14.5 14h2v2h-2v-2Z" fill="#FBBC04" />
    </svg>
  )
}

interface CalendarConnectCardProps {
  /** Whether the calendar is already connected */
  isConnected?: boolean
  /**
   * Whether calendar sync can be offered at all. When the service is not set
   * up, the card says so calmly instead of showing a button that fails.
   */
  unavailable?: boolean
  /** Called just before the browser leaves for Google's sign-in page */
  onConnect?: () => void
  /** Custom class name */
  className?: string
}

/**
 * Optional step on the Availability page: link Google Calendar so busy times
 * are blocked by themselves. Weekly hours work without it.
 */
export function CalendarConnectCard({
  isConnected = false,
  unavailable = false,
  onConnect,
  className,
}: CalendarConnectCardProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [calendarId, setCalendarId] = useState('')
  const [failed, setFailed] = useState(false)
  const [showTestSite, setShowTestSite] = useState(false)
  useEffect(() => {
    setShowTestSite(window.location.hostname === 'mentorshape.life')
  }, [])
  const { locale } = useI18n()
  const c = getPagesCopy(locale).availability.calendar

  const handleConnect = async () => {
    setIsLoading(true)
    setFailed(false)

    try {
      const response = await fetch('/api/mentor/calendar/auth-url?calendar_id=' + encodeURIComponent(calendarId.trim()))
      const data = await response.json()

      if (!response.ok || !data.data?.auth_url) {
        throw new Error(data.error?.message || 'No authorization URL returned')
      }

      onConnect?.()
      // Google's own sign-in page.
      window.location.href = data.data.auth_url
    } catch (err) {
      console.error('Calendar: could not start the connection:', err)
      setFailed(true)
      setIsLoading(false)
    }
  }

  if (isConnected || unavailable) {
    return (
      <Panel as="div" className={cx('flex items-center gap-4', className)}>
        <IconBadge icon={isConnected ? RiCalendarCheckLine : RiCalendarLine} tint={isConnected ? 'lime' : 'neutral'} size="sm" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-ms-label text-ms-ink">{isConnected ? c.connectedTitle : c.offTitle}</p>
          <p className="text-ms-body-s text-ms-ink-muted">{isConnected ? c.connectedBody : c.offBody}</p>
        </div>
      </Panel>
    )
  }

  return (
    <Panel
      as="section"
      aria-labelledby="calendar-connect-title"
      className={cx('flex flex-col gap-5 md:flex-row md:items-center md:justify-between', className)}
    >
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="calendar-connect-title" className="flex items-center gap-2 text-ms-title text-ms-ink">
            <GoogleCalendarIcon className="size-5 shrink-0" />
            {c.title}
          </h2>
          <p className="text-ms-body-s text-ms-ink-muted">{c.body}</p>
        </div>
        <ul className="flex flex-col gap-1.5">
          {c.benefits.map((benefit) => (
            <li key={benefit} className="flex items-start gap-2 text-ms-body-s text-ms-ink-muted">
              <RiCheckLine className="mt-0.5 size-4 shrink-0 text-ms-success" aria-hidden />
              {benefit}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex shrink-0 flex-col gap-2 md:max-w-[260px] md:items-end">
        <label className="text-ms-body-s">
          {locale === 'ar' ? 'معرّف تقويم Google المخصّص للاختبار' : 'Dedicated Google test calendar ID'}
          <input type="text" className="mt-1 w-full border p-2" value={calendarId} onChange={e => setCalendarId(e.target.value)} placeholder="…@group.calendar.google.com" />
        </label>
        <button
          type="button"
          onClick={handleConnect}
          disabled={isLoading || !calendarId.trim()}
          className={buttonClass('secondary', 'md', 'w-full md:w-auto')}
        >
          {isLoading ? (
            <RiLoader4Line className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
          ) : (
            <GoogleCalendarIcon className="size-4" />
          )}
          {isLoading ? c.connecting : c.connect}
        </button>
        {showTestSite && (
          <a className="text-ms-body-s underline md:text-end" href="https://mentorshape-app.vercel.app/dashboard/mentor/availability">
            {locale === 'ar' ? 'أو اربط التقويم من عنوان الاختبار باستخدام حساب Mentorshape نفسه' : 'Or connect on the test site with the same Mentorshape account'}
          </a>
        )}
        {failed ? (
          <p role="alert" className="text-ms-body-s text-ms-danger md:text-end">
            {c.failed}
          </p>
        ) : null}
        <p className="text-ms-label-s text-ms-ink-subtle md:text-end">{c.privacy}</p>
      </div>
    </Panel>
  )
}
