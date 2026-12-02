import { en, type Dictionary } from './en'
import { vi } from './vi'

export type Language = 'en' | 'vi'
export type TranslationKey = keyof Dictionary
export type TranslationVars = Record<string, string | number>
export type TFn = (key: TranslationKey, vars?: TranslationVars) => string

/** What pure helpers need to produce locale-aware text. */
export interface I18n {
  t: TFn
  locale: string
}

const dictionaries: Record<Language, Dictionary> = { en, vi }

/** BCP 47 tag used for Intl formatting: en -> "₫500,000", vi -> "500.000 ₫". */
const locales: Record<Language, string> = { en: 'en', vi: 'vi-VN' }

export const localeOf = (language: Language) => locales[language]

export function translate(language: Language, key: TranslationKey, vars?: TranslationVars) {
  const template = dictionaries[language][key] ?? en[key]
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match))
}
