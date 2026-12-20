import { NextResponse } from 'next/server'
import { shapeGoal } from '@/lib/ai/goal-shaper'

interface SharpenRequest {
  rawGoal?: string
  locale?: 'en' | 'ar'
  mentorPreferences?: string[]
}

function addDaysIso(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}

function formatShortDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return iso
  return d
    .toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
    .toUpperCase()
}

function buildFallbackSharpened(rawGoal: string, locale: 'en' | 'ar') {
  const cleaned = rawGoal.trim()
  const isAr = locale === 'ar'
  const targetIso = addDaysIso(60)
  const targetLabel = new Date(targetIso + 'T00:00:00').toLocaleDateString(
    isAr ? 'ar-AE' : 'en-GB',
    { day: 'numeric', month: 'long', year: 'numeric' }
  )

  const outcome =
    cleaned.length > 8
      ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1).replace(/\.$/, '')
      : isAr
        ? 'تحقيق خطوة عملية واضحة مع مرشد خلال 60 يوماً'
        : 'Reach a clear, measurable milestone with a mentor in 60 days'

  const offsets = [14, 30, 45, 58]
  const titles = isAr
    ? [
        'تحديد نقطة البداية وجمع أبرز الأعمال الحالية',
        'إنجاز مسودة عملية أولى ومراجعتها مع المرشد',
        'تطبيق الملاحظات وإجراء 3 محادثات متخصصة',
        'إتمام التجربة النهائية وتقييم النتائج',
      ]
    : [
        'Audit where you are today and pick 2–3 key focus areas',
        'Ship a concrete first draft and review it with a mentor',
        'Apply feedback and hold 3 focused conversations in the field',
        'Complete a mock review or live milestone check',
      ]

  return {
    outcome,
    targetDate: targetLabel,
    targetDateIso: targetIso,
    measure: isAr ? 'نتيجة ملموسة ومؤكدة خلال شهرين' : 'A concrete, verifiable outcome achieved',
    milestones: titles.map((title, idx) => {
      const iso = addDaysIso(offsets[idx])
      return {
        id: `m-${idx + 1}`,
        title,
        targetDate: iso,
        whenLabel: `BY ${formatShortDate(iso)}`,
        keep: true,
      }
    }),
    source: 'draft' as const,
  }
}

/**
 * POST /api/onboarding/sharpen-goal
 * Turns a mentee's raw words into an editable sharpened goal with 3-5 milestones (Screen 04).
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SharpenRequest
    const rawGoal = (body.rawGoal || '').trim()
    const locale = body.locale === 'ar' ? 'ar' : 'en'

    if (!rawGoal) {
      return NextResponse.json(
        { error: 'Please describe what you want to achieve first.' },
        { status: 400 }
      )
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ data: buildFallbackSharpened(rawGoal, locale) })
    }

    try {
      const shaped = await shapeGoal({
        title: rawGoal.slice(0, 200),
        duration_days: 60,
        category: 'Career',
        description: body.mentorPreferences?.length
          ? `Preferred mentor traits: ${body.mentorPreferences.join(', ')}`
          : rawGoal,
      })

      const targetIso = addDaysIso(60)
      const targetLabel = new Date(targetIso + 'T00:00:00').toLocaleDateString(
        locale === 'ar' ? 'ar-AE' : 'en-GB',
        { day: 'numeric', month: 'long', year: 'numeric' }
      )

      const milestones = (shaped.milestones || []).slice(0, 5).map((m, idx) => {
        const iso = addDaysIso(Math.max(5, Math.min(60, m.relative_day_offset || (idx + 1) * 14)))
        return {
          id: `m-${idx + 1}`,
          title: m.title,
          targetDate: iso,
          whenLabel: `BY ${formatShortDate(iso)}`,
          keep: true,
        }
      })

      return NextResponse.json({
        data: {
          outcome: shaped.refined_goal_statement,
          targetDate: targetLabel,
          targetDateIso: targetIso,
          measure: shaped.success_definition,
          milestones:
            milestones.length >= 3
              ? milestones
              : buildFallbackSharpened(rawGoal, locale).milestones,
          source: 'ai' as const,
        },
      })
    } catch (aiErr) {
      console.error('Goal shaper AI error, using structured fallback:', aiErr)
      return NextResponse.json({ data: buildFallbackSharpened(rawGoal, locale) })
    }
  } catch (error) {
    console.error('Error in POST /api/onboarding/sharpen-goal:', error)
    return NextResponse.json({ error: 'Failed to sharpen goal' }, { status: 500 })
  }
}
