'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { RiArrowRightSLine } from '@remixicon/react'
import { applyTheme, useThemeMode, type ThemeMode } from '@/components/application/theme/theme-toggle'
import { LOCALE_NAMES, SUPPORTED_LOCALES, useI18n } from '@/lib/i18n'
import { cx } from '@/utils/cx'
import { getPagesCopy } from '../pages-copy'
import { PageHeader, PageShell } from '../page-kit'
import { Eyebrow, HAIRLINE } from '../ui'

export interface SettingsSummary {
  displayName: string | null
  publicHandle: string | null
  universityName: string | null
  isMentor: boolean
  isLearner: boolean
  offersActive: number
  offersTotal: number
  /** Hours a week the mentor is open for booking. */
  weeklyHours: number
  topicCount: number
  goalCount: number
}

/**
 * Settings as short groups of rows. Each row shows the setting's name and its
 * current value side by side, so the page can be scanned without opening anything.
 */
export function SettingsView({ summary }: { summary: SettingsSummary }) {
  const { locale, setLocale } = useI18n()
  const theme = useThemeMode()
  const copy = getPagesCopy(locale)
  const c = copy.settings

  return (
    <PageShell width="reading">
      <PageHeader title={c.title} description={c.description} />

      <Group title={c.groupAccount}>
        <LinkRow href="/dashboard/profile" label={c.profile} value={summary.displayName} fallback={c.profileHint} />
        <LinkRow
          href="/dashboard/profile#onelink"
          label={c.publicLink}
          value={summary.publicHandle ? `/m/${summary.publicHandle}` : null}
          fallback={c.publicLinkUnset}
          valueDir="ltr"
        />
        <LinkRow
          href="/dashboard/settings/university"
          label={c.university}
          value={summary.universityName}
          fallback={c.universityUnset}
        />
      </Group>

      <Group title={c.groupPreferences}>
        <ChoiceRow
          name="language"
          label={c.language}
          value={locale}
          options={SUPPORTED_LOCALES.map((code) => ({ value: code, label: LOCALE_NAMES[code] }))}
          onChange={(value) => setLocale(value as (typeof SUPPORTED_LOCALES)[number])}
        />
        <ChoiceRow
          name="appearance"
          label={c.appearance}
          value={theme}
          options={[
            { value: 'light', label: c.appearanceLight },
            { value: 'dark', label: c.appearanceDark },
          ]}
          onChange={(value) => applyTheme(value as ThemeMode)}
        />
      </Group>

      {summary.isMentor ? (
        <Group title={c.groupMentoring}>
          <LinkRow
            href="/dashboard/mentor/offers"
            label={c.offers}
            value={summary.offersTotal > 0 ? c.offersValue(summary.offersActive, summary.offersTotal) : null}
            fallback={c.offersNone}
          />
          <LinkRow
            href="/dashboard/mentor/availability"
            label={c.openTimes}
            value={summary.weeklyHours > 0 ? c.openTimesValue(summary.weeklyHours) : null}
            fallback={c.openTimesNone}
          />
          <LinkRow
            href="/dashboard/mentor/profile"
            label={c.mentorDetails}
            value={summary.topicCount > 0 ? c.mentorDetailsValue(summary.topicCount) : null}
            fallback={c.mentorDetailsNone}
          />
        </Group>
      ) : null}

      {summary.isLearner ? (
        <Group title={c.groupLearning}>
          <LinkRow
            href="/dashboard/mentee/goals"
            label={c.goals}
            value={summary.goalCount > 0 ? c.goalsValue(summary.goalCount) : null}
            fallback={c.goalsNone}
          />
        </Group>
      ) : null}
    </PageShell>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  const id = `settings-${title.replace(/\s+/g, '-').toLowerCase()}`
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <Eyebrow id={id} className="px-1 text-ms-ink-muted">
        {title}
      </Eyebrow>
      {/* Rows are clipped to the card's corners, so a hovered first or last row follows the same curve. */}
      <ul className={cx('overflow-hidden rounded-ms-lg bg-ms-surface-000', HAIRLINE)}>{children}</ul>
    </section>
  )
}

const ROW = 'flex min-h-16 items-center gap-4 px-5 py-3 sm:px-6'
const ROW_DIVIDER = 'border-t border-ms-line first:border-t-0'

/** A setting that opens its own page. Shows the current value; says so when nothing is set yet. */
function LinkRow({
  href,
  label,
  value,
  fallback,
  valueDir,
}: {
  href: string
  label: string
  value: string | null
  /** Shown, quieter, when the setting has no value yet. */
  fallback: string
  valueDir?: 'ltr'
}) {
  return (
    <li className={ROW_DIVIDER}>
      <Link
        href={href}
        className={cx(
          ROW,
          'transition-colors duration-150 hover:bg-ms-surface-100',
          // Drawn inside the row so the card's clipped corners never cut the ring.
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ms-focus'
        )}
      >
        <span className="min-w-0 flex-1 text-ms-label text-ms-ink">{label}</span>
        <span
          dir={value && valueDir ? valueDir : undefined}
          className={cx(
            'min-w-0 max-w-[55%] truncate text-end text-ms-body-s',
            value ? 'text-ms-ink-muted' : 'text-ms-ink-subtle'
          )}
        >
          {value ?? fallback}
        </span>
        <RiArrowRightSLine className="size-5 shrink-0 text-ms-ink-subtle rtl:rotate-180" aria-hidden />
      </Link>
    </li>
  )
}

/** A setting changed right here: two or three choices with the current one filled in. */
function ChoiceRow({
  name,
  label,
  value,
  options,
  onChange,
}: {
  name: string
  label: string
  value: string
  options: Array<{ value: string; label: string }>
  onChange: (value: string) => void
}) {
  return (
    <li className={ROW_DIVIDER}>
      <fieldset className={cx(ROW, 'flex-wrap justify-between gap-x-4 gap-y-2')}>
        <legend className="sr-only">{label}</legend>
        <span className="text-ms-label text-ms-ink" aria-hidden>
          {label}
        </span>
        <span className="flex rounded-full bg-ms-surface-200 p-1">
          {options.map((option) => (
            <label
              key={option.value}
              className={cx(
                'flex min-h-9 cursor-pointer items-center rounded-full px-4 text-ms-label-s transition-colors duration-150',
                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ms-focus',
                option.value === value ? 'bg-ms-action text-ms-on-action' : 'text-ms-ink-muted hover:text-ms-ink'
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={option.value === value}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </span>
      </fieldset>
    </li>
  )
}
