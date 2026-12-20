'use client'

import { Bell, ShieldCheck, MessageCircle } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import type { NotificationPrefsDraft } from './types'

interface NotificationsConsentStepProps {
  notifications: NotificationPrefsDraft
  isOver18: boolean
  dateOfBirth: string
  guardianEmail: string
  consented: boolean
  onChange: (patch: {
    notifications?: NotificationPrefsDraft
    isOver18?: boolean
    dateOfBirth?: string
    guardianEmail?: string
    consented?: boolean
  }) => void
}

/**
 * Matches UI Screen 03 Step 4 ("Stay in the loop") + Screen 02 optional WhatsApp reminders
 * + N2/N4 recording consent & safeguarding confirmation.
 */
export function NotificationsConsentStep({
  notifications,
  isOver18,
  dateOfBirth,
  guardianEmail,
  consented,
  onChange,
}: NotificationsConsentStepProps) {
  const { locale } = useI18n()
  const isAr = locale === 'ar'

  const toggles: Array<{
    key: 'bookings' | 'reminders' | 'streakAtRisk' | 'newPeople'
    label: string
    sub: string
  }> = [
    {
      key: 'bookings',
      label: isAr ? 'الحجوزات والطلبات' : 'Bookings and requests',
      sub: isAr ? 'عندما يحجز أحدهم أو يرسل طلباً جديداً' : 'When someone books or sends a request',
    },
    {
      key: 'reminders',
      label: isAr ? 'تذكيرات الجلسات' : 'Session reminders',
      sub: isAr ? 'قبل الجلسة بيوم وقبلها بساعة' : 'A day before and an hour before each call',
    },
    {
      key: 'streakAtRisk',
      label: isAr ? 'حماية السلسلة الأسبوعية' : 'Streak at risk',
      sub: isAr ? 'تنبيه لطيف يوم الجمعة مع خطوة مقترحة' : 'A gentle Friday nudge with one suggested step',
    },
    {
      key: 'newPeople',
      label: isAr ? 'أشخاص جدد في موضوعاتي' : 'New people in my topics',
      sub: isAr ? 'ملخص اختياري للمرشدين والطلاب الجدد' : 'Optional highlight of new mentors and goals',
    },
  ]

  const requestBrowserNotifications = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        await Notification.requestPermission()
      } catch {
        // Ignore browser rejection
      }
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] sm:text-[40px] leading-[36px] sm:leading-[44px] font-semibold tracking-[-0.025em] text-[#1a1550]">
          {isAr ? 'ابقَ على اطلاع' : 'Stay in the loop'}
        </h1>
        <p className="text-[15px] leading-[22px] text-[#524d7a]">
          {isAr
            ? 'سنخبرك عند وجود حجز أو رد أو جلسة قريبة. لا شيء غير ذلك ما لم تفعّله بنفسك.'
            : "We'll tell you when someone books, replies or needs you. Nothing else unless you turn it on."}
        </p>
      </div>

      {/* Notification Switches Card (Screen 03) */}
      <div className="rounded-[20px] bg-white p-5 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.12)] flex flex-col gap-4">
        {toggles.map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between gap-4 cursor-pointer select-none"
          >
            <span className="flex flex-col">
              <span className="text-[15px] font-semibold text-[#1a1550]">{item.label}</span>
              <span className="text-[13px] text-[#524d7a]">{item.sub}</span>
            </span>
            <input
              type="checkbox"
              checked={notifications[item.key]}
              onChange={(e) =>
                onChange({
                  notifications: { ...notifications, [item.key]: e.target.checked },
                })
              }
              className="size-5 shrink-0 accent-[#1a1550]"
            />
          </label>
        ))}

        <div className="pt-2 border-t border-[#1a1550]/10 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={requestBrowserNotifications}
            className="inline-flex items-center gap-2 rounded-full bg-[#1a1550] text-white px-4 py-2 text-[13px] font-semibold hover:bg-[#2a2470] transition-colors"
          >
            <Bell className="size-4" />
            <span>{isAr ? 'تفعيل الإشعارات' : 'Allow notifications'}</span>
          </button>
          <span className="text-[12px] text-[#524d7a]">
            {isAr ? 'يمكنك تعديلها في الإعدادات دائماً' : 'Changeable any time in Settings'}
          </span>
        </div>
      </div>

      {/* Optional WhatsApp Reminders (Screen 02) */}
      <div className="rounded-[20px] bg-white p-5 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.12)] flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <MessageCircle className="size-4 text-[#1a1550]" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#524d7a] font-semibold">
            {isAr ? 'اختياري · تذكيرات واتساب' : 'Optional · WhatsApp reminders'}
          </span>
        </div>
        <p className="text-[13px] leading-[18px] text-[#524d7a]">
          {isAr
            ? 'نرسل لك فقط تذكيرات الجلسات: قبلها بيوم، قبلها بساعة، أو عند أي تغيير.'
            : "We'll only message about your sessions: a day before, an hour before, and if anything changes."}
        </p>
        <div
          dir="ltr"
          className="flex items-center gap-2 rounded-[12px] bg-[#f3f3fa] px-3.5 min-h-[44px] border border-[#1a1550]/14 focus-within:border-[#1a1550]"
        >
          <span className="font-mono text-[13px] font-semibold text-[#524d7a]">+971</span>
          <input
            type="tel"
            value={notifications.whatsappPhone}
            onChange={(e) =>
              onChange({
                notifications: { ...notifications, whatsappPhone: e.target.value },
              })
            }
            placeholder="50 123 4567"
            className="flex-1 bg-transparent border-0 outline-none text-[14px] text-[#1a1550] placeholder:text-[#7f7ca8]"
          />
        </div>
      </div>

      {/* Privacy, Recording & Safeguarding Consent (N2 & N4) */}
      <div className="rounded-[20px] bg-white p-5 shadow-[inset_0_0_0_1px_rgba(26,21,80,0.12)] flex flex-col gap-3.5">
        <div className="flex items-center gap-2 text-[#1a1550]">
          <ShieldCheck className="size-5 shrink-0" />
          <strong className="text-[15px] font-semibold">
            {isAr ? 'الخصوصية وسلامة الجلسات' : 'Privacy and session safety'}
          </strong>
        </div>

        <p className="text-[13px] leading-[19px] text-[#524d7a]">
          {isAr
            ? 'تسجيل المكالمات متوقف افتراضياً ولا يبدأ إلا بموافقة الطرفين. لا تُستخدم ملاحظاتك أبداً لتدريب نماذج الذكاء الاصطناعي.'
            : 'Call recording is off by default and only starts when both people agree. Your notes are never used to train AI models.'}
        </p>

        {!isOver18 && (
          <div className="rounded-[14px] bg-[#ffdce3] p-4 flex flex-col gap-3">
            <span className="text-[13px] font-semibold text-[#1a1550]">
              {isAr
                ? 'حساب دون 18 عاماً: سنرسل طلب موافقة لولي الأمر.'
                : 'Under-18 account: we will send a guardian consent email.'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => onChange({ dateOfBirth: e.target.value })}
                aria-label="Date of birth"
                className="rounded-[10px] bg-white px-3 min-h-[40px] text-[13px] text-[#1a1550] border border-[#1a1550]/15 outline-none"
              />
              <input
                type="email"
                dir="ltr"
                value={guardianEmail}
                onChange={(e) => onChange({ guardianEmail: e.target.value })}
                placeholder="guardian@example.com"
                aria-label="Guardian email"
                className="rounded-[10px] bg-white px-3 min-h-[40px] text-[13px] text-[#1a1550] border border-[#1a1550]/15 outline-none"
              />
            </div>
          </div>
        )}

        <label className="flex items-start gap-2.5 text-[14px] leading-[20px] text-[#1a1550] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={consented}
            onChange={(e) => onChange({ consented: e.target.checked })}
            className="mt-0.5 size-5 shrink-0 accent-[#1a1550]"
          />
          <span>
            {isAr
              ? 'أوافق على إرشادات المجتمع وسياسة الخصوصية والتسجيل بموافقة الطرفين.'
              : 'I agree to the community guidelines, privacy policy, and mutual recording consent rules.'}
          </span>
        </label>
      </div>
    </div>
  )
}
