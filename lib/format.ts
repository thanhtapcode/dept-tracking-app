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

export function getGreeting(now: Date) {
  const hour = now.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? '') : ''
  return (first + last).toLocaleUpperCase('vi')
}
