import { calendarOrigin } from '@/lib/mentorshape-origin'
import { NextResponse } from 'next/server'
import { requireAuth, getCurrentProfile } from '@/lib/auth-helpers'
import { createServiceClient } from '@/lib/supabase/service'
import { createOAuthState } from '@/lib/crypto/tokens'
import { getAuthorizationUrl, isTestCalendarId } from '@/lib/google/calendar-client'

/**
 * GET /api/mentor/calendar/auth-url
 * Generate Google OAuth URL with calendar.readonly scope
 * Includes state parameter with encrypted profile_id and CSRF token
 */
export async function GET(request: Request) {
  try {
    await requireAuth()
    const profile = await getCurrentProfile()

    if (!profile) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 }
      )
    }

    const supabase = createServiceClient()

    // Check if calendar is already connected
    const { data: existingConnection } = await supabase
      .from('calendar_connections')
      .select('id, provider, calendar_id, connected_at, last_sync_at')
      .eq('profile_id', profile.id)
      .single()

    if (existingConnection) {
      return NextResponse.json({ data: { connection: existingConnection } })
    }
    const calendarId = new URL(request.url).searchParams.get('calendar_id')
    if (!calendarId) return NextResponse.json({data: {requires_test_calendar: true}})
    if (!isTestCalendarId(calendarId)) {
      return NextResponse.json(
        {
          error: {
            code: 'TEST_CALENDAR_REQUIRED',
            message: 'Enter the ID of a secondary calendar dedicated to this test.',
          },
        },
        { status: 400 }
      )
    }

    // Create encrypted state parameter with profile_id and CSRF token
    const state = createOAuthState(profile.id, calendarId)

    // Generate the Google OAuth URL
    const authUrl = getAuthorizationUrl(state, calendarOrigin(request.url) + '/api/mentor/calendar/callback')

    return NextResponse.json({
      data: {
        auth_url: authUrl,
      },
    })
  } catch (error) {
    console.error('Error in GET /api/mentor/calendar/auth-url:', error)

    // Check for specific error types
    if (error instanceof Error) {
      if (error.message.includes('ENCRYPTION_KEY')) {
        return NextResponse.json(
          {
            error: {
              code: 'CONFIG_ERROR',
              message: 'Calendar integration is not properly configured',
            },
          },
          { status: 500 }
        )
      }
      if (error.message.includes('GOOGLE_CLIENT')) {
        return NextResponse.json(
          {
            error: {
              code: 'CONFIG_ERROR',
              message: 'Google OAuth is not properly configured',
            },
          },
          { status: 500 }
        )
      }
    }

    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to generate auth URL' } },
      { status: 500 }
    )
  }
}
