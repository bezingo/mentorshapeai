'use client'

import { Compass, GraduationCap, Sparkles, Users, Building2 } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import type { OnboardingRole } from './types'

interface RolePickerStepProps {
  value: OnboardingRole
  onChange: (role: OnboardingRole) => void
}

/**
 * Matches UI Screen 03 Step 1: "How do you want to use mentorshape?"
 * Four poster-colored role cards (Sky, Lime, Blush, Surface-000) with thick ink ring selection.
 */
export function RolePickerStep({ value, onChange }: RolePickerStepProps) {
  const { locale } = useI18n()
  const isAr = locale === 'ar'

  const roles: Array<{
    id: OnboardingRole
    icon: typeof Users
    title: string
    sub: string
    bg: string
  }> = [
    {
      id: 'mentor',
      icon: Users,
      title: isAr ? 'إرشاد الآخرين' : 'Mentor others',
      sub: isAr
        ? 'شارك خبرتك، احجز جلسات، وشارك مواردك'
        : 'Share what you know, book sessions, sell resources',
      bg: '#9dc4ff',
    },
    {
      id: 'mentee',
      icon: GraduationCap,
      title: isAr ? 'ابحث عن مرشد' : 'Find a mentor',
      sub: isAr
        ? 'حدّد هدفك وتعرّف على أشخاص حقّقوه قبلك'
        : "Set a goal and get matched with people who've done it",
      bg: '#e2f79e',
    },
    {
      id: 'both',
      icon: Sparkles,
      title: isAr ? 'كلاهما' : 'Both',
      sub: isAr
        ? 'أرشد في مجال وتعلّم في مجال آخر'
        : 'Mentor in one area, learn in another',
      bg: '#ffdce3',
    },
    {
      id: 'reverse',
      icon: Compass,
      title: isAr ? 'إرشاد عكسي (تطوير القادة)' : 'Mentor upward',
      sub: isAr
        ? 'علّم أصحاب الخبرة أدوات الذكاء الاصطناعي والتقنيات الحديثة'
        : 'Teach experienced people AI and new tools',
      bg: '#ffffff',
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] sm:text-[40px] leading-[36px] sm:leading-[44px] font-semibold tracking-[-0.025em] text-[#1a1550]">
          {isAr ? 'كيف تريد استخدام mentorshape؟' : 'How do you want to use mentorshape?'}
        </h1>
        <p className="text-[15px] leading-[22px] text-[#524d7a]">
          {isAr
            ? 'اختر دوراً للبدء. يمكنك التبديل أو إضافة الجانب الآخر في أي وقت.'
            : 'Pick one. You can switch or add the other side any time.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {roles.map((role) => {
          const Icon = role.icon
          const selected = value === role.id
          return (
            <button
              key={role.id}
              type="button"
              onClick={() => onChange(role.id)}
              aria-pressed={selected}
              style={{
                background: role.bg,
                boxShadow: selected
                  ? 'inset 0 0 0 3px #1a1550'
                  : 'inset 0 0 0 1px rgba(26, 21, 80, 0.14)',
              }}
              className="flex items-center gap-3.5 rounded-[20px] p-4 sm:p-5 text-start text-[#1a1550] transition-transform active:scale-[0.99] cursor-pointer"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-[#1a1550] shadow-xs">
                <Icon className="size-5" />
              </span>
              <span className="flex flex-col gap-0.5 min-w-0">
                <strong className="text-[17px] leading-[22px] font-semibold text-[#1a1550]">
                  {role.title}
                </strong>
                <span className="text-[14px] leading-[20px] text-[#1a1550]/80">{role.sub}</span>
              </span>
            </button>
          )
        })}
      </div>

      {/* Institutional / University coordinator path */}
      <button
        type="button"
        onClick={() => onChange('org_admin')}
        aria-pressed={value === 'org_admin'}
        style={{
          boxShadow:
            value === 'org_admin'
              ? 'inset 0 0 0 2.5px #1a1550'
              : 'inset 0 0 0 1px rgba(26, 21, 80, 0.14)',
        }}
        className="flex items-center justify-between gap-3 rounded-[16px] bg-white px-4 py-3.5 text-start text-[#1a1550] hover:bg-[#fafafe] transition-colors"
      >
        <span className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#f3f3fa] text-[#1a1550]">
            <Building2 className="size-4" />
          </span>
          <span className="flex flex-col">
            <span className="text-[14px] font-semibold">
              {isAr ? 'إدارة برنامج جامعة أو مدرسة' : 'Run a university or school programme'}
            </span>
            <span className="text-[12px] text-[#524d7a]">
              {isAr
                ? 'استيراد القوائم، توثيق الطلاب والخريجين، وتقارير الفصل'
                : 'Verify students and alumni, approve matches, export term reports'}
            </span>
          </span>
        </span>
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#524d7a] shrink-0">
          {value === 'org_admin' ? (isAr ? 'مُختار' : 'Selected') : isAr ? 'منسّق' : 'Org admin'}
        </span>
      </button>
    </div>
  )
}
