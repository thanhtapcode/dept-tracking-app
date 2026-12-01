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

const groupFormatter = new Intl.NumberFormat('en', { maximumFractionDigits: 0 })

/** "500000" -> "500,000"; zero is an empty field so the placeholder shows. */
export function formatAmountInput(amount: number) {
  return amount > 0 ? groupFormatter.format(amount) : ''
}
