'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { motion } from 'motion/react'
import {
  RiCloseLine,
  RiFlagLine,
  RiGiftLine,
  RiGraduationCapLine,
  RiGroupLine,
  RiHome5Line,
  RiMenuLine,
  RiSettings3Line,
  RiTimeLine,
  RiUserLine,
} from '@remixicon/react'
import { cx } from '@/utils/cx'
import { useI18n } from '@/lib/i18n'
import { BrandMark } from '@/components/layout/brand-mark'

type NavRole = 'mentor' | 'mentee' | 'counselor'

type IconComponent = React.ComponentType<{ className?: string }>

type NavKey = keyof typeof import('@/lib/i18n/locales/en').en.nav

interface NavItem {
  titleKey: NavKey
  href: string
  icon: IconComponent
  roles?: NavRole[]
  /** Other paths that belong to this entry, so it stays highlighted there. */
  alsoMatches?: string[]
}

interface NavSection {
  /** Optional small label above the group. */
  labelKey?: NavKey
  items: NavItem[]
}

/**
 * One entry per destination. "Sessions" used to point at /dashboard/focuses,
 * which only redirects to Collaborations, so it showed the same page twice.
 * The role home at /dashboard replaces the separate "Mentor Dashboard" entry.
 */
const navSections: NavSection[] = [
  {
    items: [
      { titleKey: 'home', href: '/dashboard', icon: RiHome5Line },
      { titleKey: 'myGoals', href: '/dashboard/mentee/goals', icon: RiFlagLine, roles: ['mentee'] },
      { titleKey: 'collaborations', href: '/dashboard/collaborations', icon: RiGroupLine },
      {
        titleKey: 'counselor',
        href: '/dashboard/counselor',
        icon: RiGraduationCapLine,
        roles: ['counselor'],
        alsoMatches: ['/dashboard/org'],
      },
    ],
  },
  {
    labelKey: 'mentoring',
    items: [
      { titleKey: 'offers', href: '/dashboard/mentor/offers', icon: RiGiftLine, roles: ['mentor'] },
      { titleKey: 'availability', href: '/dashboard/mentor/availability', icon: RiTimeLine, roles: ['mentor'] },
    ],
  },
  {
    labelKey: 'account',
    items: [
      {
        titleKey: 'profile',
        href: '/dashboard/profile',
        icon: RiUserLine,
        alsoMatches: ['/dashboard/mentor/profile'],
      },
      { titleKey: 'settings', href: '/dashboard/settings', icon: RiSettings3Line },
    ],
  },
]

/**
 * The entry whose path (or one of its extra paths) is the longest match for the
 * current page. Shared with the phone menu so both highlight the same place.
 */
export function activeNavHref(
  pathname: string,
  items: { href: string; alsoMatches?: string[] }[]
): string | null {
  let best: { href: string; length: number } | null = null
  for (const item of items) {
    for (const prefix of [item.href, ...(item.alsoMatches ?? [])]) {
      const matches = pathname === prefix || pathname.startsWith(prefix + '/')
      if (matches && (!best || prefix.length > best.length)) {
        best = { href: item.href, length: prefix.length }
      }
    }
  }
  return best?.href ?? null
}

const ACTIVE_PILL_SPRING = { type: 'spring', stiffness: 520, damping: 42, mass: 0.7 } as const

interface DashboardSidebarProps {
  roles?: NavRole[]
}

export function DashboardSidebar({ roles }: DashboardSidebarProps) {
  const pathname = usePathname()
  const { t } = useI18n()
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const userRoles = roles ?? ['mentee']
  const visibleSections = navSections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => !item.roles || item.roles.some((role) => userRoles.includes(role))
      ),
    }))
    .filter((section) => section.items.length > 0)

  const activeHref = activeNavHref(
    pathname,
    visibleSections.flatMap((section) => section.items)
  )

  return (
    <>
      {/* Mobile menu button. `start-4` follows the reading direction by itself. */}
      <div className="fixed start-4 top-3.5 z-50 lg:hidden">
        <button
          type="button"
          aria-label={isMobileOpen ? t.nav.closeMenu : t.nav.openMenu}
          aria-expanded={isMobileOpen}
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-ms-line bg-ms-surface-000 text-ms-ink-muted transition-colors duration-150 hover:bg-ms-surface-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ms-focus"
        >
          {isMobileOpen ? <RiCloseLine className="size-5" aria-hidden /> : <RiMenuLine className="size-5" aria-hidden />}
        </button>
      </div>

      {/* Sidebar: always on the reading-start side; slides off that side on mobile. */}
      <aside
        className={cx(
          'fixed inset-y-0 start-0 z-40 w-[248px] p-3 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none',
          isMobileOpen
            ? 'translate-x-0'
            : '-translate-x-full lg:translate-x-0 rtl:translate-x-full rtl:lg:translate-x-0'
        )}
      >
        <div className="flex h-full flex-col rounded-ms-lg bg-ms-midnight p-4 shadow-sidebar">
          {/* Logo. Extra top room on mobile keeps it clear of the menu button. */}
          <div className="px-2 pb-5 pt-12 lg:pt-2">
            <Link
              href="/dashboard"
              onClick={() => setIsMobileOpen(false)}
              className="inline-flex rounded-ms-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ms-on-midnight"
            >
              <BrandMark tone="reverse" height={28} />
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto" aria-label={t.nav.dashboard}>
            {visibleSections.map((section, sectionIndex) => (
              <div key={section.labelKey ?? 'main'}>
                {sectionIndex > 0 && <div className="my-2.5 h-px bg-ms-midnight-700" aria-hidden />}
                {section.labelKey && (
                  <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase leading-[14px] tracking-[0.08em] text-ms-on-midnight/65">
                    {t.nav[section.labelKey]}
                  </p>
                )}
                <ul className="flex flex-col gap-0.5">
                  {section.items.map((item) => {
                    const Icon = item.icon
                    const isActive = item.href === activeHref

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setIsMobileOpen(false)}
                          aria-current={isActive ? 'page' : undefined}
                          className={cx(
                            'relative flex items-center gap-3 rounded-full px-3 py-2.5 text-ms-body leading-5 transition-colors duration-150',
                            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ms-on-midnight',
                            isActive
                              ? 'font-semibold text-ms-on-tint'
                              : 'font-medium text-ms-on-midnight/80 hover:bg-ms-midnight-700 hover:text-ms-on-midnight'
                          )}
                        >
                          {isActive && (
                            <motion.span
                              layoutId="dashboard-sidebar-active"
                              transition={ACTIVE_PILL_SPRING}
                              className="absolute inset-0 rounded-full bg-ms-sky"
                              aria-hidden
                            />
                          )}
                          <Icon className="relative size-5 shrink-0" />
                          <span className="relative">{t.nav[item.titleKey]}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </nav>

          {/* Footer */}
          <p className="px-3 pt-3 text-ms-body-s text-ms-on-midnight/60">{t.app.pilotLabel}</p>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/70 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden
        />
      )}
    </>
  )
}
