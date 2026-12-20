import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { isValidHandle } from '@/lib/utils/slug'

/**
 * Public OneLink handle availability check used during sign-up before account creation.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const raw = (searchParams.get('handle') || '').trim().toLowerCase()

    if (!raw) {
      return NextResponse.json(
        { error: { code: 'MISSING_HANDLE', message: 'Handle parameter required' } },
        { status: 400 }
      )
    }

    const validation = isValidHandle(raw)
    if (!validation.valid) {
      return NextResponse.json({
        data: {
          available: false,
          handle: raw,
          error: validation.error,
          suggestions: [],
        },
      })
    }

    // Graceful preview fallback if Supabase env vars are not configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({
        data: {
          available: true,
          handle: raw,
          suggestions: [],
        },
      })
    }

    const supabase = createServiceClient()
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('public_handle', raw)
      .maybeSingle()

    if (!existing) {
      return NextResponse.json({
        data: {
          available: true,
          handle: raw,
          suggestions: [],
        },
      })
    }

    const year = new Date().getFullYear().toString().slice(-2)
    const candidates = [`${raw}-${year}`, `${raw}-ae`, `${raw}-mentor`]
    const { data: taken } = await supabase
      .from('profiles')
      .select('public_handle')
      .in('public_handle', candidates)

    const takenSet = new Set((taken || []).map((r) => r.public_handle))
    const suggestions = candidates.filter((c) => !takenSet.has(c)).slice(0, 2)

    return NextResponse.json({
      data: {
        available: false,
        handle: raw,
        error: 'That handle is already taken',
        suggestions,
      },
    })
  } catch (error) {
    console.error('Error checking public handle availability:', error)
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to check handle availability' } },
      { status: 500 }
    )
  }
}
