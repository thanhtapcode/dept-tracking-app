import type { TFn } from '@/locales'
import { DEFAULT_LOCALE } from './format'

/** Local calendar day as "yyyy-mm-dd", the value format of <input type="date">. */
export function toInputDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** Today keeps its exact time so new entries sort after earlier ones; other days use noon. */
export function dateInputToIso(value: string, now = new Date()) {
  if (value === toInputDate(now)) return now.toISOString()
  return new Date(`${value}T12:00:00`).toISOString()
}

export function describeInputDate(
  value: string,
  { t, locale = DEFAULT_LOCALE }: { t: TFn; locale?: string },
  now = new Date(),
) {
  if (value === toInputDate(now)) return t('common.today')
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (value === toInputDate(yesterday)) return t('common.yesterday')
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(`${value}T12:00:00`),
  )
}
