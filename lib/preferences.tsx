'use client'

import { useRouter } from 'next/navigation'
import { createContext, useContext, useEffect, useMemo, useState, useTransition } from 'react'
import { updateProfile } from '@/app/actions'
import type { Language } from '@/locales'
import type { ProfileRow } from './types'

export type { Language }
export type NotificationKey = 'reminders' | 'repayments' | 'confirmations'

interface Preferences {
  profileName: string
  setProfileName: (name: string) => void
  language: Language
  setLanguage: (language: Language) => void
  hideBalances: boolean
  setHideBalances: (hidden: boolean) => void
  notifications: Record<NotificationKey, boolean>
  setNotification: (key: NotificationKey, enabled: boolean) => void
}

const PreferencesContext = createContext<Preferences | null>(null)

export function PreferencesProvider({ profile, children }: { profile: ProfileRow; children: React.ReactNode }) {
  const router = useRouter()
  const [, startSaving] = useTransition()
  const [notifications, setNotifications] = useState<Record<NotificationKey, boolean>>({
    reminders: true,
    repayments: true,
    confirmations: true,
  })
  const language = profile.locale

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const value = useMemo<Preferences>(() => {
    const save = (changes: Parameters<typeof updateProfile>[0]) =>
      startSaving(async () => {
        await updateProfile(changes)
        router.refresh()
      })

    return {
      profileName: profile.name,
      setProfileName: (name) => save({ name }),
      language,
      setLanguage: (next) => save({ locale: next }),
      hideBalances: profile.hide_balances,
      setHideBalances: (hidden) => save({ hideBalances: hidden }),
      notifications,
      setNotification: (key, enabled) => setNotifications((prev) => ({ ...prev, [key]: enabled })),
    }
  }, [profile, language, notifications, router])

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider')
  return context
}
