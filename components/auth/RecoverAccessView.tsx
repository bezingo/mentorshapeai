'use client'

import { ChevronLeft, ChevronRight, Mail, Edit3, Lock, MessageSquare } from 'lucide-react'
import { useI18n } from '@/lib/i18n'

interface RecoverAccessViewProps {
  email?: string
  onBack: () => void
  onResendLink: () => void
  onUseDifferentEmail: () => void
  onUseEmailCode: () => void
  isResending?: boolean
}

/**
 * Matches UI Screen 02: "Let's get you in" access recovery flow (Flow 15).
 */
export function RecoverAccessView({
  email,
  onBack,
  onResendLink,
  onUseDifferentEmail,
  onUseEmailCode,
  isResending = false,
}: RecoverAccessViewProps) {
  const { locale } = useI18n()
  const isAr = locale === 'ar'

  const options = [
    {
      id: 'resend',
      icon: Mail,
      title: isAr ? 'أعد إرسال الرابط' : 'Send the link again',
      sub: isAr
        ? 'تحقّق من البريد غير المرغوب والعروض الترويجية أيضاً'
        : 'Check spam and promotions too',
      onClick: onResendLink,
      disabled: isResending || !email,
    },
    {
      id: 'different-email',
      icon: Edit3,
      title: isAr ? 'استخدم بريداً إلكترونياً آخر' : 'Use a different email',
      sub: isAr
        ? 'سنتحقّق إن كان مرتبطاً بحساب'
        : "We'll check if it has an account",
      onClick: onUseDifferentEmail,
      disabled: false,
    },
    {
      id: 'lost-oauth',
      icon: Lock,
      title: isAr
        ? 'لا أستطيع استخدام Google أو Apple بعد الآن'
        : "I can't use Google or Apple any more",
      sub: isAr
        ? 'تحقّق عبر بريدك الإلكتروني ورابط الدخول'
        : 'Verify with your email and a sign-in link',
      onClick: onUseEmailCode,
      disabled: false,
    },
    {
      id: 'support',
      icon: MessageSquare,
      title: isAr ? 'تواصل مع الدعم' : 'Talk to support',
      sub: isAr ? 'نرد عادةً خلال يوم واحد' : 'Usually replies within a day',
      href: 'mailto:support@mentorshape.ai?subject=Account%20recovery%20help',
      disabled: false,
    },
  ]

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

      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] leading-[34px] font-semibold tracking-[-0.02em] text-[#1a1550]">
          {isAr ? 'لنساعدك في الدخول' : "Let's get you in"}
        </h1>
        {email && (
          <p className="text-[14px] leading-[20px] text-[#524d7a]">
            {isAr ? `الحساب: ${email}` : `Trying to sign in with ${email}`}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {options.map((item) => {
          const Icon = item.icon
          const inner = (
            <>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#f3f3fa] text-[#1a1550]">
                <Icon className="size-5" />
              </span>
              <span className="flex-1 min-w-0 text-start">
                <span className="block text-[15px] font-semibold leading-[20px] text-[#1a1550]">
                  {item.title}
                </span>
                <span className="block text-[13px] leading-[18px] text-[#524d7a] mt-0.5">
                  {item.sub}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-[#7f7ca8] rtl:rotate-180" />
            </>
          )

          const cls =
            'w-full flex items-center gap-3.5 rounded-[16px] bg-white p-4 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.12)] hover:shadow-[inset_0_0_0_1.5px_#1a1550] transition-shadow disabled:opacity-50'

          if (item.href) {
            return (
              <a key={item.id} href={item.href} className={cls}>
                {inner}
              </a>
            )
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              disabled={item.disabled}
              className={cls}
            >
              {inner}
            </button>
          )
        })}
      </div>
    </div>
  )
}
