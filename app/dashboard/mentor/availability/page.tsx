'use client'

import { useState, useEffect, useCallback } from 'react'
import { RiRefreshLine } from '@remixicon/react'
import { buttonClass } from '@/components/dashboard/ui'
import { LoadErrorPanel, PageHeader, PageShell, SkeletonPanels } from '@/components/dashboard/page-kit'
import { getPagesCopy } from '@/components/dashboard/pages-copy'
import { useI18n } from '@/lib/i18n'
import { AvailabilityManager } from '@/components/mentor/availability/AvailabilityManager'
import { CalendarConnectCard } from '@/components/mentor/calendar/CalendarConnectCard'
import { CalendarConnectionStatus } from '@/components/mentor/calendar/CalendarConnectionStatus'
import type { TimeSlot } from '@/lib/utils/availability'

interface CalendarConnection {
  id: string
  provider: string
  calendar_id: string | null
  last_sync_at: string | null
  connected_at: string
}

/** What the calendar card can offer right now. */
type CalendarState = 'checking' | 'available' | 'connected' | 'unavailable'

export default function MentorAvailabilityPage() {
  const { locale } = useI18n()
  const copy = getPagesCopy(locale)
  const c = copy.availability
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(false)
  const [calendarState, setCalendarState] = useState<CalendarState>('checking')
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [timezone, setTimezone] = useState<string>('')
  const [calendarConnection, setCalendarConnection] = useState<CalendarConnection | null>(null)

  const loadPage = useCallback(async () => {
    setIsLoading(true)
    setError(false)

    try {
      const availResponse = await fetch('/api/mentor/availability')
      const availResult = await availResponse.json()

      if (!availResponse.ok) {
        throw new Error(availResult.error?.message || 'Failed to fetch availability')
      }

      const fetchedSlots = availResult.data || []
      setSlots(fetchedSlots)

      // Timezone comes from the first saved slot.
      if (fetchedSlots.length > 0 && fetchedSlots[0].timezone) {
        setTimezone(fetchedSlots[0].timezone)
      }
    } catch (err) {
      console.error('Availability: could not load weekly hours:', err)
      setError(true)
      setIsLoading(false)
      return
    }

    // Calendar sync is optional. Ask whether it can be offered:
    // a link back means yes, 409 means already connected, anything else means not set up.
    try {
      const calResponse = await fetch('/api/mentor/calendar/auth-url')
      const calResult = await calResponse.json().catch(() => null)

      if (calResult?.data?.connection) {
        setCalendarConnection(calResult.data.connection)
        setCalendarState('connected')
      } else if (calResponse.status === 409) {
        setCalendarState('connected')
      } else if (calResponse.ok && calResult?.data?.requires_test_calendar) {
        setCalendarState('available')
      } else {
        setCalendarState('unavailable')
      }
    } catch {
      setCalendarState('unavailable')
    }

    setIsLoading(false)
  }, [])

  useEffect(() => {
    void loadPage()
  }, [loadPage])

  // Save slots to the server
  const handleSaveSlots = useCallback(async (newSlots: TimeSlot[], newTimezone: string) => {
    // Get existing slot IDs (non-temp IDs)
    const existingIds = slots
      .filter(s => s.id && !s.id.startsWith('temp-'))
      .map(s => s.id)

    // Determine slots to create, update, and delete
    const slotsToCreate = newSlots.filter(s => s.id && s.id.startsWith('temp-'))
    const slotsToUpdate = newSlots.filter(s => s.id && !s.id.startsWith('temp-') && existingIds.includes(s.id))
    const idsToDelete = existingIds.filter(id => !newSlots.find(s => s.id === id))

    // Create new slots
    for (const slot of slotsToCreate) {
      const response = await fetch('/api/mentor/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          day_of_week: slot.day_of_week,
          start_time: slot.start_time,
          end_time: slot.end_time,
          timezone: newTimezone,
        }),
      })

      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error?.message || 'Failed to create slot')
      }
    }

    // Update existing slots
    for (const slot of slotsToUpdate) {
      const response = await fetch(`/api/mentor/availability/${slot.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          day_of_week: slot.day_of_week,
          start_time: slot.start_time,
          end_time: slot.end_time,
          timezone: newTimezone,
          is_active: slot.is_active,
        }),
      })

      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error?.message || 'Failed to update slot')
      }
    }

    // Delete removed slots
    for (const id of idsToDelete) {
      const response = await fetch(`/api/mentor/availability/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error?.message || 'Failed to delete slot')
      }
    }

    // Refresh the slots list
    const response = await fetch('/api/mentor/availability')
    const result = await response.json()
    if (response.ok) {
      setSlots(result.data || [])
      setTimezone(newTimezone)
    }
  }, [slots])

  // Refresh busy blocks from calendar
  const handleRefreshBusy = useCallback(async () => {
    const response = await fetch('/api/mentor/calendar/sync', {
      method: 'POST',
    })

    if (!response.ok) {
      const result = await response.json()
      throw new Error(result.error?.message || 'Failed to sync calendar')
    }
  }, [])

  // Handle calendar disconnect
  const handleDisconnect = useCallback(async () => {
    const response = await fetch('/api/mentor/calendar/disconnect', {
      method: 'DELETE',
    })

    if (!response.ok) {
      const result = await response.json()
      throw new Error(result.error?.message || 'Failed to disconnect calendar')
    }

    setCalendarConnection(null)
    setCalendarState('available')
  }, [])

  const isConnected = calendarState === 'connected'

  return (
    <PageShell>
      <PageHeader title={c.title} description={c.description} />

      {isLoading ? <SkeletonPanels count={2} label={c.loading} /> : null}

      {!isLoading && error ? (
        <LoadErrorPanel
          title={c.errorTitle}
          body={c.errorBody}
          actions={
            <button type="button" onClick={() => void loadPage()} className={buttonClass('primary', 'md')}>
              <RiRefreshLine className="size-4" aria-hidden />
              {copy.common.tryAgain}
            </button>
          }
        />
      ) : null}

      {!isLoading && !error ? (
        <>
          {/* Weekly hours come first: they are what this page is for. */}
          <AvailabilityManager
            initialSlots={slots}
            initialTimezone={timezone}
            calendarConnected={isConnected}
            onSaveSlots={handleSaveSlots}
            onRefreshBusy={isConnected ? handleRefreshBusy : undefined}
            showPreview={true}
            showCalendarStatus={false}
          />

          {/* Calendar sync is optional, so it sits after the hours. */}
          {calendarConnection ? (
            <CalendarConnectionStatus
              isConnected={true}
              calendarEmail={calendarConnection.calendar_id}
              lastSyncAt={calendarConnection.last_sync_at}
              onDisconnect={handleDisconnect}
              onSync={handleRefreshBusy}
            />
          ) : (
            <CalendarConnectCard isConnected={isConnected} unavailable={calendarState === 'unavailable'} />
          )}
        </>
      ) : null}
    </PageShell>
  )
}
