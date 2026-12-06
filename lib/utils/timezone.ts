import { fromZonedTime, formatInTimeZone } from 'date-fns-tz'

/**
 * Timezone conversion utilities for availability management.
 * Handles timezone conversions, DST transitions, and IANA timezone validation.
 */

/**
 * Common IANA timezone identifiers organized by region
 */
export const COMMON_TIMEZONES = {
  'North America': [
    'America/New_York',      // Eastern
    'America/Chicago',       // Central
    'America/Denver',        // Mountain
    'America/Los_Angeles',   // Pacific
    'America/Phoenix',       // Arizona (no DST)
    'America/Anchorage',     // Alaska
    'Pacific/Honolulu',      // Hawaii
    'America/Toronto',       // Canada Eastern
    'America/Vancouver',     // Canada Pacific
  ],
  'Europe': [
    'Europe/London',         // GMT/BST
    'Europe/Paris',          // CET
    'Europe/Berlin',         // CET
    'Europe/Amsterdam',      // CET
    'Europe/Madrid',         // CET
    'Europe/Rome',           // CET
    'Europe/Zurich',         // CET
    'Europe/Stockholm',      // CET
    'Europe/Vienna',         // CET
    'Europe/Warsaw',         // CET
    'Europe/Athens',         // EET
    'Europe/Moscow',         // MSK
  ],
  'Asia': [
    'Asia/Dubai',            // GST
    'Asia/Kolkata',          // IST
    'Asia/Singapore',        // SGT
    'Asia/Hong_Kong',        // HKT
    'Asia/Tokyo',            // JST
    'Asia/Seoul',            // KST
    'Asia/Shanghai',         // CST China
    'Asia/Bangkok',          // ICT
    'Asia/Jakarta',          // WIB
  ],
  'Pacific': [
    'Australia/Sydney',      // AEST/AEDT
    'Australia/Melbourne',   // AEST/AEDT
    'Australia/Brisbane',    // AEST (no DST)
    'Australia/Perth',       // AWST
    'Pacific/Auckland',      // NZST/NZDT
    'Pacific/Fiji',          // FJT
  ],
  'Other': [
    'UTC',
    'Africa/Johannesburg',   // SAST
    'Africa/Cairo',          // EET
    'America/Sao_Paulo',     // BRT
    'America/Mexico_City',   // CST Mexico
  ],
} as const

/**
 * Flat list of all common timezones
 */
export const ALL_TIMEZONES = Object.values(COMMON_TIMEZONES).flat()

/**
 * Check if a timezone string is a valid IANA timezone
 */
export function isValidTimezone(timezone: string): boolean {
  if (!timezone || (timezone !== 'UTC' && timezone !== 'GMT' && !timezone.includes('/'))) return false
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone })
    return true
  } catch {
    return false
  }
}

/**
 * Get the user's detected timezone from browser
 * Falls back to UTC if detection fails
 */
export function getDetectedTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

/**
 * Get the current UTC offset string for a timezone (e.g., "+05:30", "-08:00")
 * 
 * @param timezone - IANA timezone identifier
 * @param date - Optional date to check offset for (defaults to now)
 */
export function getTimezoneOffset(timezone: string, date: Date = new Date()): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'shortOffset',
    })
    const parts = formatter.formatToParts(date)
    const offsetPart = parts.find(p => p.type === 'timeZoneName')
    if (offsetPart) {
      // Convert "GMT+5:30" to "+05:30" format
      const match = offsetPart.value.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/)
      if (match) {
        const [, sign, hours, minutes = '00'] = match
        return `${sign}${hours.padStart(2, '0')}:${minutes}`
      }
      if (offsetPart.value === 'GMT') {
        return '+00:00'
      }
    }
    return '+00:00'
  } catch {
    return '+00:00'
  }
}

/**
 * Get timezone offset in minutes for a specific date
 * 
 * @param timezone - IANA timezone identifier
 * @param date - Date to check offset for
 * @returns Offset in minutes (positive = ahead of UTC)
 */
export function getTimezoneOffsetMinutes(timezone: string, date: Date = new Date()): number {
  const offset = getTimezoneOffset(timezone, date)
  const hours = Number(offset.slice(1, 3))
  const minutes = Number(offset.slice(4, 6))
  return (offset.startsWith('-') ? -1 : 1) * (hours * 60 + minutes) || 0
}

/**
 * Convert a time slot from one timezone to another for a specific date
 * 
 * @param time - Time in HH:mm format
 * @param sourceTimezone - Source IANA timezone
 * @param targetTimezone - Target IANA timezone
 * @param date - The specific date (to handle DST correctly)
 * @returns Converted time in HH:mm format
 */
export function convertTime(
  time: string,
  sourceTimezone: string,
  targetTimezone: string,
  date: Date = new Date()
): string {
  return formatInTimeZone(timeToUTC(time, sourceTimezone, date), targetTimezone, 'HH:mm')
}

/**
 * Convert a time slot from a timezone to UTC for a specific date
 * 
 * @param time - Time in HH:mm format in the source timezone
 * @param timezone - Source IANA timezone
 * @param date - The specific date (for DST calculation)
 * @returns Date object in UTC
 */
export function timeToUTC(
  time: string,
  timezone: string,
  date: Date = new Date()
): Date {
  const day = date.toISOString().slice(0, 10)
  return fromZonedTime(day + 'T' + time, timezone)
}

/**
 * Convert a UTC date to a time string in a specific timezone
 * 
 * @param utcDate - Date object in UTC
 * @param timezone - Target IANA timezone
 * @returns Time in HH:mm format in the target timezone
 */
export function utcToTime(utcDate: Date, timezone: string): string {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  
  return formatter.format(utcDate)
}

/**
 * Get a formatted timezone label for display
 * 
 * @param timezone - IANA timezone identifier
 * @returns Formatted label like "(GMT+05:30) Asia/Kolkata"
 */
export function getTimezoneLabel(timezone: string): string {
  const offset = getTimezoneOffset(timezone)
  const offsetStr = offset === '+00:00' ? 'GMT' : `GMT${offset}`
  return `(${offsetStr}) ${timezone.replace(/_/g, ' ')}`
}

/**
 * Expand a weekly availability pattern to specific dates within a range
 * 
 * @param dayOfWeek - Day of week (0-6)
 * @param startTime - Start time (HH:mm)
 * @param endTime - End time (HH:mm)
 * @param timezone - Slot timezone
 * @param fromDate - Start of date range
 * @param toDate - End of date range
 * @returns Array of expanded slots with specific dates
 */
export function expandAvailabilityToDateRange(
  dayOfWeek: number,
  startTime: string,
  endTime: string,
  timezone: string,
  fromDate: Date,
  toDate: Date
): Array<{
  date: string // YYYY-MM-DD
  start_time: string // HH:mm
  end_time: string // HH:mm
  start_utc: Date
  end_utc: Date
}> {
  const slots: Array<{
    date: string
    start_time: string
    end_time: string
    start_utc: Date
    end_utc: Date
  }> = []
  
  // Normalize dates to start of day
  const from = new Date(fromDate)
  from.setUTCHours(0, 0, 0, 0)
  
  const to = new Date(toDate)
  to.setUTCHours(23, 59, 59, 999)
  
  // Iterate through each day in the range
  const currentDate = new Date(from)
  
  while (currentDate <= to) {
    if (currentDate.getUTCDay() === dayOfWeek) {
      const dateStr = currentDate.toISOString().split('T')[0]
      
      // Convert times to UTC for this specific date
      const startUtc = timeToUTC(startTime, timezone, currentDate)
      const endUtc = timeToUTC(endTime, timezone, currentDate)
      
      slots.push({
        date: dateStr,
        start_time: startTime,
        end_time: endTime,
        start_utc: startUtc,
        end_utc: endUtc,
      })
    }
    
    // Move to next day
    currentDate.setUTCDate(currentDate.getUTCDate() + 1)
  }
  
  return slots
}

/**
 * Check if two time ranges (in UTC) overlap
 * 
 * @param start1 - Start of first range (Date)
 * @param end1 - End of first range (Date)
 * @param start2 - Start of second range (Date)
 * @param end2 - End of second range (Date)
 * @returns True if ranges overlap
 */
export function doDateRangesOverlap(
  start1: Date,
  end1: Date,
  start2: Date,
  end2: Date
): boolean {
  return start1 < end2 && start2 < end1
}

/**
 * Subtract busy blocks from available slots
 * 
 * @param slots - Array of available slots (with start_utc, end_utc)
 * @param busyBlocks - Array of busy blocks (with start_time, end_time as Date)
 * @returns Array of available slots with busy blocks removed
 */
export function subtractBusyBlocks<T extends { start_utc: Date; end_utc: Date }>(
  slots: T[],
  busyBlocks: Array<{ start_time: Date; end_time: Date }>
): T[] {
  return slots.filter(slot => {
    // Check if any busy block overlaps with this slot
    for (const busy of busyBlocks) {
      if (doDateRangesOverlap(
        slot.start_utc,
        slot.end_utc,
        busy.start_time,
        busy.end_time
      )) {
        return false // This slot is blocked
      }
    }
    return true // Slot is available
  })
}
