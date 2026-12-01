'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Pencil } from 'lucide-react'
import { usePreferences, type Language } from '@/lib/preferences'
import { useTheme, type Theme } from '@/lib/theme'
import { useToast } from '@/lib/toast'
import { FriendAvatar } from '@/components/friend-avatar'
import { textInputClass } from '@/components/form-parts'
import { SegmentedControl } from '@/components/segmented-control'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ActionRow, ChoiceRow, SettingsGroup, ToggleRow, ValueRow } from './settings-parts'

const MAX_NAME_LENGTH = 24

const languageOptions: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'vi', label: 'Tiếng Việt' },
]

const themeOptions: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
]

function ProfileGroup() {
  const { profileName, setProfileName } = usePreferences()
  const { showToast } = useToast()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(profileName)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const errorId = useId()

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  function startEditing() {
    setDraft(profileName)
    setError(null)
    setEditing(true)
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const next = draft.trim().replace(/\s+/g, ' ')
    if (!next) {
      setError('Enter the name your friends know you by.')
      inputRef.current?.focus()
      return
    }
    setProfileName(next)
    setEditing(false)
    showToast('Name updated')
  }

  return (
    <SettingsGroup title="Profile">
      <div className="flex items-center gap-4 px-4 py-4">
        <FriendAvatar name={profileName} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-xl font-semibold">{profileName}</p>
          <p className="text-[14px] text-muted-foreground">How friends see you</p>
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 px-4 py-4">
          <label htmlFor={inputId} className="text-[15px] font-medium">
            Name
          </label>
          <input
            ref={inputRef}
            id={inputId}
            value={draft}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="given-name"
            onChange={(event) => {
              setDraft(event.target.value)
              if (error) setError(null)
            }}
            aria-invalid={error !== null}
            aria-describedby={error ? errorId : undefined}
            className={cn(textInputClass, error && 'border-negative')}
          />
          {error && (
            <p id={errorId} role="alert" className="text-[14px] text-negative">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" className="flex-1">
              Save
            </Button>
            <Button variant="secondary" className="flex-1" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <ActionRow label="Edit name" icon={<Pencil aria-hidden />} onClick={startEditing} />
      )}
    </SettingsGroup>
  )
}

export function SettingsScreen() {
  const { language, setLanguage, hideBalances, setHideBalances, notifications, setNotification } = usePreferences()
  const { theme, setTheme } = useTheme()
  const { showToast } = useToast()

  return (
    <>
      <header>
        <h1 className="text-[34px] leading-tight font-bold">Settings</h1>
      </header>

      <ProfileGroup />

      <SettingsGroup title="Preferences" footer="App translations are coming soon.">
        <ChoiceRow label="Language">
          <SegmentedControl label="Language" options={languageOptions} value={language} onChange={setLanguage} />
        </ChoiceRow>
        <ChoiceRow label="Theme">
          <SegmentedControl label="Theme" options={themeOptions} value={theme} onChange={setTheme} />
        </ChoiceRow>
        <ValueRow label="Currency" value="Vietnamese đồng (₫)" />
      </SettingsGroup>

      <SettingsGroup title="Notifications">
        <ToggleRow
          label="Reminders"
          description="A nudge when a debt has been open for a while."
          checked={notifications.reminders}
          onChange={(enabled) => setNotification('reminders', enabled)}
        />
        <ToggleRow
          label="Repayments"
          description="When a friend records a repayment to you."
          checked={notifications.repayments}
          onChange={(enabled) => setNotification('repayments', enabled)}
        />
        <ToggleRow
          label="Confirmations"
          description="When a friend confirms or disputes an entry."
          checked={notifications.confirmations}
          onChange={(enabled) => setNotification('confirmations', enabled)}
        />
      </SettingsGroup>

      <SettingsGroup title="Privacy">
        <ToggleRow
          label="Hide balances"
          description="Blur amounts so nobody can read them over your shoulder."
          checked={hideBalances}
          onChange={setHideBalances}
        />
      </SettingsGroup>

      <SettingsGroup title="About">
        <ValueRow label="Version" value="1.0.0" />
        <ActionRow label="Terms of Service" onClick={() => showToast('Terms will be published at launch')} />
        <ActionRow label="Privacy Policy" onClick={() => showToast('Privacy policy will be published at launch')} />
      </SettingsGroup>
    </>
  )
}
