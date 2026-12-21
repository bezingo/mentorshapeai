import { createServiceClient } from '@/lib/supabase/service'
import { expandAvailabilityToDateRange } from '@/lib/utils/timezone'
import { fetchBusyBlocks, getCalendarClient } from './calendar-client'

/** Check both connected test calendars at booking time, including changes since sync. */
export async function bookingAvailability(mentor: string, learner: string, start: Date, end: Date) {
  const db = createServiceClient()
  const { data: hours, error: hoursError } = await db.from('mentor_availability')
    .select('day_of_week, start_time, end_time, timezone').eq('profile_id', mentor).eq('is_active', true)
  if (hoursError) throw new Error('Weekly hours are unavailable')
  if (hours?.length) {
    const day = 86400000
    const withinHours = hours.some(row => expandAvailabilityToDateRange(
      row.day_of_week, row.start_time, row.end_time, row.timezone,
      new Date(+start - day), new Date(+end + day),
    ).some(slot => slot.start_utc <= start && end <= slot.end_utc))
    if (!withinHours) return 'Choose a time within the mentor’s weekly hours.'
  }
  const {data: connections, error} = await db.from('calendar_connections')
    .select('profile_id, calendar_id').in('profile_id', [mentor, learner])
  if (error) throw new Error('Calendar connections are unavailable')
  for (const connection of connections || []) {
    const calendar = await getCalendarClient(connection.profile_id)
    if (!calendar) throw new Error('Reconnect the test calendar to check availability')
    const busy = await fetchBusyBlocks(calendar, connection.calendar_id, start.toISOString(), end.toISOString())
    if (busy.length) return 'A participant is busy at this time.'
  }
  return null
}
