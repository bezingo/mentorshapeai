'use client'

import { useId, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { RiArrowLeftSLine, RiCheckLine, RiGraduationCapLine, RiLoader4Line } from '@remixicon/react'
import { useI18n } from '@/lib/i18n'
import { cx } from '@/utils/cx'
import { getPagesCopy, type PagesCopy } from '../pages-copy'
import { IconBadge, PageHeader, PageShell, Panel } from '../page-kit'
import { buttonClass, Eyebrow, FOCUS_RING } from '../ui'

type Role = 'admin' | 'mentor' | 'mentee'

export interface UniversityMembership {
  name: string
  role: Role
}

type Notice = { kind: 'error' | 'success'; text: string } | null

/** Turns the server's reply into a sentence the member can act on. */
function errorText(message: unknown, errors: PagesCopy['university']['errors']): string {
  const text = typeof message === 'string' ? message.toLowerCase() : ''
  if (text.includes('already a member')) return errors.already
  if (text.includes('has expired')) return errors.expiredCode
  if (text.includes('invalid or expired invite')) return errors.invalidCode
  if (text.includes('email domain') || text.includes('invalid email')) return errors.noDomain
  return errors.generic
}

/**
 * The member's university: shows the one they belong to, or lets them join
 * with an invite code or their university email address.
 */
export function UniversityView({ membership }: { membership: UniversityMembership | null }) {
  const { locale } = useI18n()
  const copy = getPagesCopy(locale)
  const c = copy.university
  const router = useRouter()
  const codeId = useId()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState<'code' | 'email' | null>(null)
  const [notice, setNotice] = useState<Notice>(null)

  async function join(mode: 'code' | 'email') {
    setBusy(mode)
    setNotice(null)
    try {
      const response = await fetch('/api/org/invites/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'code' ? { invite_code: code.trim() } : { auto_domain: true }),
      })
      const result = await response.json().catch(() => null)

      if (!response.ok) {
        setNotice({ kind: 'error', text: errorText(result?.error, c.errors) })
        return
      }

      setNotice({ kind: 'success', text: c.joined(result?.data?.org_name ?? c.title) })
      setCode('')
      router.refresh()
    } catch {
      setNotice({ kind: 'error', text: c.errors.generic })
    } finally {
      setBusy(null)
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (code.trim() && !busy) void join('code')
  }

  return (
    <PageShell width="reading">
      <div className="flex flex-col gap-4">
        <Link
          href="/dashboard/settings"
          className={cx(
            '-ms-1 inline-flex w-fit items-center gap-1 rounded-full py-1 pe-2 text-ms-label-s text-ms-ink-muted hover:text-ms-ink',
            FOCUS_RING
          )}
        >
          <RiArrowLeftSLine className="size-4 rtl:rotate-180" aria-hidden />
          {c.back}
        </Link>
        <PageHeader title={c.title} description={membership ? undefined : c.description} />
      </div>

      {notice ? (
        <p
          role={notice.kind === 'error' ? 'alert' : 'status'}
          className={cx(
            'flex items-start gap-2 rounded-ms-md bg-ms-surface-200 px-4 py-3 text-ms-body-s',
            notice.kind === 'error' ? 'text-ms-danger' : 'text-ms-success'
          )}
        >
          {notice.kind === 'success' ? <RiCheckLine className="mt-0.5 size-4 shrink-0" aria-hidden /> : null}
          {notice.text}
        </p>
      ) : null}

      {membership ? (
        <Panel as="section" aria-label={c.memberEyebrow} className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <IconBadge icon={RiGraduationCapLine} tint="sky" />
            <div className="flex min-w-0 flex-col gap-1">
              <Eyebrow className="text-ms-ink-muted">{c.memberEyebrow}</Eyebrow>
              <h2 className="truncate text-ms-title text-ms-ink">{membership.name || c.title}</h2>
              <p className="text-ms-body-s text-ms-ink-muted">{c.memberBody(c.roles[membership.role])}</p>
            </div>
          </div>
          {membership.role === 'admin' ? (
            <Link href="/dashboard/org/workspace" className={buttonClass('primary', 'md')}>
              {c.manageSchool}
            </Link>
          ) : null}
        </Panel>
      ) : (
        <>
          <Panel as="section" aria-labelledby={`${codeId}-title`} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h2 id={`${codeId}-title`} className="text-ms-title text-ms-ink">
                {c.joinTitle}
              </h2>
              <p className="text-ms-body-s text-ms-ink-muted">{c.joinBody}</p>
            </div>
            <form onSubmit={onSubmit} className="flex flex-col gap-2">
              <label htmlFor={codeId} className="text-ms-label-s text-ms-ink">
                {c.codeLabel}
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id={codeId}
                  name="invite_code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder={c.codePlaceholder}
                  aria-describedby={`${codeId}-hint`}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  dir="ltr"
                  className={cx(
                    'h-12 min-w-0 flex-1 rounded-full bg-ms-surface-000 px-5 text-ms-body text-ms-ink placeholder:text-ms-ink-subtle',
                    'shadow-[inset_0_0_0_1.5px_var(--color-ms-line-strong)]',
                    FOCUS_RING
                  )}
                />
                <button
                  type="submit"
                  disabled={!code.trim() || busy !== null}
                  className={buttonClass('accent', 'md', 'disabled:cursor-not-allowed disabled:opacity-50')}
                >
                  {busy === 'code' ? (
                    <RiLoader4Line className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                  ) : null}
                  {busy === 'code' ? c.joining : c.join}
                </button>
              </div>
              <p id={`${codeId}-hint`} className="text-ms-label-s text-ms-ink-subtle">
                {c.codeHint}
              </p>
            </form>
          </Panel>

          <Panel as="section" aria-labelledby={`${codeId}-email`} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-col gap-1">
              <Eyebrow className="text-ms-ink-muted">{c.orDivider}</Eyebrow>
              <h2 id={`${codeId}-email`} className="text-ms-title text-ms-ink">
                {c.emailTitle}
              </h2>
              <p className="max-w-[48ch] text-ms-body-s text-ms-ink-muted">{c.emailBody}</p>
            </div>
            <button
              type="button"
              onClick={() => void join('email')}
              disabled={busy !== null}
              className={buttonClass('secondary', 'md', 'disabled:cursor-not-allowed disabled:opacity-50')}
            >
              {busy === 'email' ? (
                <RiLoader4Line className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
              ) : null}
              {busy === 'email' ? c.emailChecking : c.emailCheck}
            </button>
          </Panel>
        </>
      )}
    </PageShell>
  )
}
