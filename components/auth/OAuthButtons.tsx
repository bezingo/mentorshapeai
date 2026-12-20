'use client'

import { Loader2 } from 'lucide-react'
import { useI18n } from '@/lib/i18n'

export type OAuthProviderId = 'google' | 'apple' | 'linkedin'

interface OAuthButtonsProps {
  loadingProvider: OAuthProviderId | null
  disabled?: boolean
  onSelect: (provider: OAuthProviderId) => void
}

/**
 * Matches UI Screens 01 & 02: Continue with Google / Apple / LinkedIn buttons.
 */
export function OAuthButtons({
  loadingProvider,
  disabled = false,
  onSelect,
}: OAuthButtonsProps) {
  const { locale } = useI18n()
  const isAr = locale === 'ar'

  const btnCls =
    'w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-white text-[#1a1550] min-h-[48px] px-5 text-[15px] font-semibold shadow-[inset_0_0_0_1.5px_rgba(26,21,80,0.16)] hover:shadow-[inset_0_0_0_1.5px_#1a1550] hover:bg-[#fafafe] transition-all disabled:opacity-50'

  return (
    <div className="flex flex-col gap-2.5">
      <button
        type="button"
        onClick={() => onSelect('google')}
        disabled={disabled || loadingProvider !== null}
        className={btnCls}
      >
        {loadingProvider === 'google' ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <svg className="size-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
        )}
        <span>{isAr ? 'المتابعة بحساب Google' : 'Continue with Google'}</span>
      </button>

      <button
        type="button"
        onClick={() => onSelect('apple')}
        disabled={disabled || loadingProvider !== null}
        className={btnCls}
      >
        {loadingProvider === 'apple' ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
          </svg>
        )}
        <span>{isAr ? 'المتابعة بحساب Apple' : 'Continue with Apple'}</span>
      </button>

      <button
        type="button"
        onClick={() => onSelect('linkedin')}
        disabled={disabled || loadingProvider !== null}
        className={btnCls}
      >
        {loadingProvider === 'linkedin' ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true">
            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
          </svg>
        )}
        <span>{isAr ? 'المتابعة بحساب LinkedIn' : 'Continue with LinkedIn'}</span>
      </button>
    </div>
  )
}
