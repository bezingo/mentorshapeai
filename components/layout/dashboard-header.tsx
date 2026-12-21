'use client'

import Link from 'next/link'
import { LanguageToggle } from '@/components/ui/language-toggle'
import { UserMenu } from '@/components/auth/UserMenu'
import { ThemeToggle } from '@/components/application/theme/theme-toggle'
import { BrandMark } from '@/components/layout/brand-mark'

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ms-line bg-ms-surface-100/80 px-4 backdrop-blur-md lg:px-6">
      {/* Room for the mobile menu button, then the brand mark (the sidebar carries it on desktop) */}
      <div className="w-9 shrink-0 lg:hidden" />
      <Link
        href="/dashboard"
        aria-label="mentorshape"
        className="inline-flex rounded-ms-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ms-focus lg:hidden"
      >
        <BrandMark height={24} wordmark={false} />
      </Link>

      {/* Controls sit at the reading-end edge. `justify-end` already mirrors in RTL. */}
      <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3">
        <LanguageToggle />
        <ThemeToggle appearance="segmented" />
        <span className="hidden h-6 w-px bg-ms-line sm:block" aria-hidden />
        <UserMenu />
      </div>
    </header>
  )
}
