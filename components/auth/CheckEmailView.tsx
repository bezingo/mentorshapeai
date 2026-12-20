'use client'

import { ChevronLeft, Mail, ArrowUpRight, Loader2 } from 'lucide-react'
import { useI18n } from '@/lib/i18n'

interface CheckEmailViewProps {
  email: string
  emailConfigured: boolean
  onBack: () => void
  onRecover: () => void
  onResend: () => void
  onSwitchToPassword: () => void
  isResending?: boolean
  resentNotice?: boolean
}

/**
 * Matches UI Screen 02: "Check your email" magic-link sent state (Flows 11, 12, 14).
 */
export function CheckEmailView({
  email,
  emailConfigured,
  onBack,
  onRecover,
  onResend,
  onSwitchToPassword,
  isResending = false,
  resentNotice = false,
}: CheckEmailViewProps) {
  const { locale } = useI18n()
  const isAr = locale === 'ar'

  const getMailHref = () => {
    const domain = email.split('@')[1]?.toLowerCase() || ''
    if (domain.includes('gmail.com')) return 'https://mail.google.com'
    if (domain.includes('outlook.') || domain.includes('hotmail.') || domain.includes('live.')) {
      return 'https://outlook.live.com'
    }
    return 'mailto:'
  }

  return (
    <div className="flex flex-col gap-5">
      <button
        type="button"
        onClick={onBack}
        aria-label={isAr ? 'رجوع' : 'Back'}
        className="inline-flex size-10 items-center justify-center rounded-full bg-white text-[#1a1550] shadow-[inset_0_0_0_1px_rgba(26,21,80,0.14)] hover:bg-[#e7e7f3] transition-colors"
      >
        <ChevronLeft className="size-5 rtl:rotate-180" />
      </button>

      <span className="flex size-16 items-center justify-center rounded-[16px] bg-[#9dc4ff] text-[#1a1550]">
        <Mail className="size-7" />
      </span>

      <h1 className="text-[32px] leading-[34px] font-semibold tracking-[-0.02em] text-[#1a1550]">
        {isAr ? 'تحقّق من بريدك الإلكتروني' : 'Check your email'}
      </h1>

      <p className="text-[17px] leading-[26px] text-[#524d7a]">
        {isAr ? (
          <>
            أرسلنا رابطاً إلى <b className="font-semibold text-[#1a1550]">{email}</b>. يعمل لمدة 15
            دقيقة على هذا الجهاز.
          </>
        ) : (
          <>
            We sent a link to <b className="font-semibold text-[#1a1550]">{email}</b>. It works for
            15 minutes on this device.
          </>
        )}
      </p>

      {!emailConfigured && (
        <div className="rounded-[12px] bg-[#ffdce3] px-4 py-3 text-[13px] leading-[18px] text-[#1a1550]">
          {isAr
            ? 'خدمة إرسال البريد غير مفعّلة في هذه البيئة التجريبية. يمكنك المتابعة بكلمة المرور الآن.'
            : 'Email delivery is not enabled in this preview environment yet. You can continue immediately with a password below.'}
        </div>
      )}

      {resentNotice && (
        <div className="rounded-[12px] bg-[#e2f79e] px-4 py-3 text-[13px] font-medium text-[#1a1550]">
          {isAr ? 'تم إرسال رابط جديد إلى بريدك.' : 'A fresh sign-in link is on its way.'}
        </div>
      )}

      <a
        href={getMailHref()}
        target={getMailHref().startsWith('http') ? '_blank' : undefined}
        rel={getMailHref().startsWith('http') ? 'noreferrer' : undefined}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1a1550] text-white min-h-[52px] px-6 text-[15px] font-semibold hover:bg-[#2a2470] transition-colors"
      >
        <span>{isAr ? 'افتح تطبيق البريد' : 'Open mail app'}</span>
        <ArrowUpRight className="size-4" />
      </a>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onResend}
          disabled={isResending}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full min-h-[44px] px-4 text-[14px] font-semibold text-[#1a1550] hover:bg-[#e7e7f3] transition-colors disabled:opacity-50"
        >
          {isResending && <Loader2 className="size-4 animate-spin" />}
          {isAr ? 'أعد إرسال الرابط' : 'Resend link'}
        </button>

        <button
          type="button"
          onClick={onRecover}
          className="w-full inline-flex items-center justify-center rounded-full min-h-[44px] px-4 text-[14px] font-semibold text-[#524d7a] hover:text-[#1a1550] hover:bg-[#e7e7f3] transition-colors"
        >
          {isAr ? 'لم يصلك الرابط؟' : "Didn't get it?"}
        </button>

        <button
          type="button"
          onClick={onSwitchToPassword}
          className="w-full inline-flex items-center justify-center rounded-full min-h-[44px] px-4 text-[13px] font-medium text-[#524d7a] underline underline-offset-4 hover:text-[#1a1550]"
        >
          {isAr ? 'استخدم كلمة المرور بدلاً من ذلك' : 'Use password instead'}
        </button>
      </div>
    </div>
  )
}
