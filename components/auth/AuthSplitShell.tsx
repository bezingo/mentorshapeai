'use client'

import { ReactNode } from 'react'
import { LanguageToggle } from '@/components/ui/language-toggle'
import { useI18n } from '@/lib/i18n'
import { AscentLogo } from './AscentLogo'

interface AuthSplitShellProps {
  children: ReactNode
}

/**
 * Split-screen auth shell matching UI Screen 01 (Sign up / sign in · web)
 * and responsive mobile header matching UI Screen 02.
 */
export function AuthSplitShell({ children }: AuthSplitShellProps) {
  const { locale, dir } = useI18n()
  const isAr = locale === 'ar'

  return (
    <div
      dir={dir}
      className="min-h-screen flex flex-col lg:flex-row bg-[#f3f3fa] text-[#1a1550]"
    >
      {/* Left Brand Panel (Desktop) */}
      <section className="hidden lg:flex lg:flex-1 lg:basis-[520px] relative overflow-hidden bg-[#1a1550] text-white flex-col justify-between p-10 min-h-screen">
        <div className="relative z-10 flex items-center justify-between gap-4">
          <AscentLogo tone="reverse" height={30} href="/" />
          <div className="rounded-full bg-white/10 p-0.5 text-white [&_button]:text-white [&_button:hover]:bg-white/15">
            <LanguageToggle />
          </div>
        </div>

        {/* Four staggered brand arches (Screen 01) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 480 360"
          className="pointer-events-none absolute -end-5 top-[120px] w-[480px] h-[360px]"
        >
          <rect x="0" y="210" width="104" height="200" rx="52" fill="#e2f79e" />
          <rect x="120" y="140" width="104" height="270" rx="52" fill="#ffdce3" />
          <rect x="240" y="70" width="104" height="340" rx="52" fill="#9dc4ff" />
          <rect x="360" y="0" width="104" height="410" rx="52" fill="#ff5122" />
        </svg>

        <figure className="relative z-10 m-0 max-w-[420px] flex flex-col gap-4">
          <blockquote className="m-0 font-semibold text-[32px] leading-[36px] tracking-[-0.02em]">
            {isAr
              ? '«مكالمة واحدة مع خريج وفّرت عليّ سنة من التخمين.»'
              : '“One call with an alum saved me a year of guessing.”'}
          </blockquote>
          <figcaption className="text-[15px] leading-[22px] text-white/85">
            {isAr
              ? 'عمر رحمن، طالب إدارة أعمال، تم الربط في الأسبوع الأول'
              : 'Omar Rahman, BBA student, matched in week one'}
          </figcaption>
        </figure>
      </section>

      {/* Mobile Top Bar */}
      <header className="flex lg:hidden items-center justify-between px-4 py-3.5 bg-[#1a1550] text-white">
        <AscentLogo tone="reverse" height={24} href="/" />
        <div className="rounded-full bg-white/10 p-0.5 text-white [&_button]:text-white [&_button:hover]:bg-white/15">
          <LanguageToggle />
        </div>
      </header>

      {/* Right Form Column */}
      <main className="flex-1 lg:basis-[520px] flex items-center justify-center px-5 py-8 sm:px-6 sm:py-10">
        <div className="w-full max-w-[420px]">{children}</div>
      </main>
    </div>
  )
}
