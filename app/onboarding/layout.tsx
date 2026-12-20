'use client'

import { ReactNode } from 'react'
import { useI18n } from '@/lib/i18n'

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  const { dir } = useI18n()

  return (
    <div dir={dir} className="min-h-screen flex flex-col bg-[#f3f3fa] text-[#1a1550]">
      {children}
    </div>
  )
}
