import type { TFn } from '@/locales'

export const DEFAULT_LOCALE = 'en'

const moneyFormatters = new Map<string, Intl.NumberFormat>()

/** VND has no decimals. en -> "₫500,000", vi-VN -> "500.000 ₫". */
export function formatMoney(
  amount: number,
  { locale = DEFAULT_LOCALE, signed = false }: { locale?: string; signed?: boolean } = {},
) {
  const key = `${locale}:${signed}`
  let formatter = moneyFormatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
      signDisplay: signed ? 'exceptZero' : 'auto',
    })
    moneyFormatters.set(key, formatter)
  }
  return formatter.format(amount)
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export function formatRelativeDate(iso: string, now: Date, locale = DEFAULT_LOCALE) {
  const elapsed = now.getTime() - new Date(iso).getTime()
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })

  if (elapsed < MINUTE) return rtf.format(0, 'second')
  if (elapsed < HOUR) return rtf.format(-Math.floor(elapsed / MINUTE), 'minute')
  if (elapsed < DAY) return rtf.format(-Math.floor(elapsed / HOUR), 'hour')
  if (elapsed < 7 * DAY) return rtf.format(-Math.floor(elapsed / DAY), 'day')

  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(new Date(iso))
}

export function formatShortDate(iso: string, locale = DEFAULT_LOCALE) {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(new Date(iso))
}

export function formatMonthYear(iso: string, locale = DEFAULT_LOCALE) {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(iso))
}

/** Lowercase, accent-free text so "Duc" finds "Đức". */
export function normalizeText(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/gi, 'd')
    .toLocaleLowerCase()
}

/** Vietnamese names put the given name last: "Võ Bảo Ngọc" -> "Ngọc". */
export function givenNameOf(fullName: string) {
  const parts = fullName.trim().split(/\s+/)
  return parts[parts.length - 1] ?? fullName
}

export function getGreeting(now: Date, t: TFn) {
  const hour = now.getHours()
  if (hour < 12) return t('greeting.morning')
  if (hour < 18) return t('greeting.afternoon')
  return t('greeting.evening')
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? '') : ''
  return (first + last).toLocaleUpperCase('vi')
}
