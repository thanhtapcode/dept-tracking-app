'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { currentUser } from '@/data/mock'
import type { Language } from '@/locales'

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

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [profileName, setProfileName] = useState(currentUser.name)
  const [language, setLanguage] = useState<Language>('en')
  const [hideBalances, setHideBalances] = useState(false)
  const [notifications, setNotifications] = useState<Record<NotificationKey, boolean>>({
    reminders: true,
    repayments: true,
    confirmations: true,
  })

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const value = useMemo<Preferences>(
    () => ({
      profileName,
      setProfileName,
      language,
      setLanguage,
      hideBalances,
      setHideBalances,
      notifications,
      setNotification: (key, enabled) => setNotifications((prev) => ({ ...prev, [key]: enabled })),
    }),
    [profileName, language, hideBalances, notifications],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider')
  return context
}
