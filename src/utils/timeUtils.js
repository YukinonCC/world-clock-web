import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)

export function normalizeTimezone(timezone) {
  if (!timezone || typeof timezone !== 'string') {
    return ''
  }

  return timezone.trim()
}

export function formatTime(timestamp, timezoneName) {
  return dayjs(timestamp).tz(timezoneName).format('HH:mm:ss')
}

export function formatDate(timestamp, timezoneName) {
  return dayjs(timestamp).tz(timezoneName).format('YYYY-MM-DD dddd')
}

export function formatOffsetText(timestamp, timezoneName, localTimezone) {
  const targetOffset = dayjs(timestamp).tz(timezoneName).utcOffset()
  const localOffset = dayjs(timestamp).tz(localTimezone).utcOffset()
  const diffMinutes = targetOffset - localOffset

  if (diffMinutes === 0) {
    return '与本地时区一致'
  }

  const absMinutes = Math.abs(diffMinutes)
  const hours = Math.floor(absMinutes / 60)
  const minutes = absMinutes % 60
  const unit = minutes > 0 ? `${hours}小时${minutes}分钟` : `${hours}小时`

  return diffMinutes > 0 ? `比本地快 ${unit}` : `比本地慢 ${unit}`
}

export function parseStoredCities(rawValue, availableTimezones) {
  if (!rawValue) {
    return []
  }

  try {
    const parsed = JSON.parse(rawValue)
    if (!Array.isArray(parsed)) {
      return []
    }

    const allowedSet = new Set(availableTimezones)

    return parsed
      .map((item) => {
        if (!item || typeof item.timezone !== 'string') {
          return null
        }

        const timezoneName = normalizeTimezone(item.timezone)
        if (!allowedSet.has(timezoneName)) {
          return null
        }

        return toCityRecord(timezoneName, Boolean(item.fixed))
      })
      .filter(Boolean)
  } catch {
    return []
  }
}

export function toCityRecord(timezoneName, fixed = false) {
  const parts = timezoneName.split('/')
  const cityName = parts[parts.length - 1].replace(/_/g, ' ')

  return {
    timezone: timezoneName,
    label: cityName,
    fixed,
  }
}
