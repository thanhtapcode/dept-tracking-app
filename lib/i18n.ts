'use client'

import { useMemo } from 'react'
import { localeOf, translate, type I18n, type TFn } from '@/locales'
import { formatMoney } from './format'
import { usePreferences } from './preferences'

export interface Translator extends I18n {
  language: 'en' | 'vi'
  /** Money formatted for the active language. */
  money: (amount: number, options?: { signed?: boolean }) => string
}

/** Translations, locale and money formatting for the language chosen in Settings. */
export function useT(): Translator & { t: TFn } {
  const { language } = usePreferences()

  return useMemo(() => {
    const locale = localeOf(language)
    const t: TFn = (key, vars) => translate(language, key, vars)
    return {
      t,
      locale,
      language,
      money: (amount, options) => formatMoney(amount, { locale, signed: options?.signed }),
    }
  }, [language])
}
