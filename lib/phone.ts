/**
 * Turns what people usually type (0912 345 678, 912345678, +84 912 345 678) into
 * E.164 (+84912345678). Returns null when it isn't a Vietnamese mobile number.
 */
export function toVietnamE164(input: string): string | null {
  let digits = input.replace(/[\s.\-()]/g, '')
  if (digits.startsWith('+84')) digits = digits.slice(3)
  else if (digits.startsWith('0')) digits = digits.slice(1)
  if (!/^[35789]\d{8}$/.test(digits)) return null
  return `+84${digits}`
}

/** "84912345678" or "+84912345678" -> "+84 ••• ••• •78" */
export function maskPhone(phone: string | undefined | null): string {
  if (!phone) return ''
  const digits = phone.replace(/\D/g, '')
  if (!digits.startsWith('84') || digits.length < 4) return `+${digits.slice(0, -2).replace(/\d/g, '•')}${digits.slice(-2)}`
  const national = digits.slice(2)
  const hidden = '•'.repeat(Math.max(national.length - 2, 0))
  const masked = hidden + national.slice(-2)
  const groups = masked.match(/.{1,3}/g) ?? [masked]
  return `+84 ${groups.join(' ')}`
}
