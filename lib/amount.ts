export const MAX_AMOUNT = 99_999_999_999

/**
 * Turns whatever the user typed into whole VND. Separators and symbols are
 * ignored; a trailing "k" (thousand) or "m" (million) multiplies, so "500k"
 * becomes 500,000.
 */
export function parseAmountInput(raw: string): number {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return 0
  const multiplier = /m\s*$/i.test(raw) ? 1_000_000 : /k\s*$/i.test(raw) ? 1_000 : 1
  return Math.min(Number(digits.slice(0, 11)) * multiplier, MAX_AMOUNT)
}

const groupFormatters = new Map<string, Intl.NumberFormat>()

/** "500000" -> "500,000" (en) or "500.000" (vi-VN); zero is an empty field so the placeholder shows. */
export function formatAmountInput(amount: number, locale = 'en') {
  if (amount <= 0) return ''
  let formatter = groupFormatters.get(locale)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 })
    groupFormatters.set(locale, formatter)
  }
  return formatter.format(amount)
}
