'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  RiFlagLine,
  RiGiftLine,
  RiGroupLine,
  RiHome5Line,
  RiSettings3Line,
  RiTimeLine,
  RiUserLine,
} from '@remixicon/react'
import { cx } from '@/utils/cx'
import { useI18n } from '@/lib/i18n'
import { activeNavHref } from '@/components/layout/dashboard-sidebar'

type NavRole = 'mentor' | 'mentee' | 'counselor'

type IconComponent = React.ComponentType<{ className?: string }>

interface NavItem {
  titleKey: keyof typeof import('@/lib/i18n/locales/en').en.nav
  href: string
  icon: IconComponent
  isCenter?: boolean
  alsoMatches?: string[]
}

const HOME: NavItem = { titleKey: 'home', href: '/dashboard', icon: RiHome5Line }
const PEOPLE: NavItem = {
  titleKey: 'collaborations',
  href: '/dashboard/collaborations',
  icon: RiGroupLine,
  isCenter: true,
}
const PROFILE: NavItem = {
  titleKey: 'profile',
  href: '/dashboard/profile',
  icon: RiUserLine,
  alsoMatches: ['/dashboard/mentor/profile'],
}

/** Five slots, picked for the role. The centre slot is where requests and sessions live. */
function itemsFor(roles: NavRole[]): NavItem[] {
  if (roles.includes('mentor')) {
    return [
      HOME,
      { titleKey: 'offers', href: '/dashboard/mentor/offers', icon: RiGiftLine },
      PEOPLE,
      { titleKey: 'availability', href: '/dashboard/mentor/availability', icon: RiTimeLine },
      // Mentors have no Settings slot here, so Settings lights up Profile
      { ...PROFILE, alsoMatches: [...(PROFILE.alsoMatches ?? []), '/dashboard/settings'] },
    ]
  }
  return [
    HOME,
    { titleKey: 'goals', href: '/dashboard/mentee/goals', icon: RiFlagLine },
    PEOPLE,
    { titleKey: 'settings', href: '/dashboard/settings', icon: RiSettings3Line },
    PROFILE,
  ]
}

interface MobileBottomNavProps {
  roles?: NavRole[]
}

export function MobileBottomNav({ roles }: MobileBottomNavProps) {
  const pathname = usePathname()
  const { t } = useI18n()

  const userRoles = roles ?? ['mentee']
  const items = itemsFor(userRoles)
  // Role colour: sky for mentors, lime for learners
  const activeTint = userRoles.includes('mentor') ? 'bg-ms-sky' : 'bg-ms-lime'

  const activeHref = activeNavHref(pathname, items)

  return (
    <nav
      aria-label={t.nav.dashboard}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ms-line bg-ms-surface-000/95 backdrop-blur-md lg:hidden"
    >
      <ul className="grid grid-cols-5 items-end px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5">
        {items.map((item) => {
          const Icon = item.icon
          const isActive = item.href === activeHref
          const title = t.nav[item.titleKey]

          return (
            <li key={item.href} className="min-w-0">
              <Link
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cx(
                  'group flex min-w-0 flex-col items-center gap-1 rounded-ms-md py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ms-focus',
                  item.isCenter && '-mt-5'
                )}
              >
                {item.isCenter ? (
                  <span
                    className={cx(
                      'flex size-12 items-center justify-center rounded-full ring-4 ring-ms-surface-000 transition-colors duration-150',
                      isActive ? cx(activeTint, 'text-ms-on-tint') : 'bg-ms-action text-ms-on-action'
                    )}
                  >
                    <Icon className="size-6" aria-hidden />
                  </span>
                ) : (
                  <span
                    className={cx(
                      'flex h-[30px] w-12 items-center justify-center rounded-full transition-colors duration-150',
                      isActive ? cx(activeTint, 'text-ms-on-tint') : 'text-ms-ink-subtle group-hover:text-ms-ink'
                    )}
                  >
                    <Icon className="size-[22px]" aria-hidden />
                  </span>
                )}
                <span
                  className={cx(
                    'whitespace-nowrap text-[11px] leading-[14px] tracking-tight',
                    isActive ? 'font-semibold text-ms-ink' : 'font-medium text-ms-ink-subtle'
                  )}
                >
                  {title}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
