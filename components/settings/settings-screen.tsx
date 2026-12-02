'use client'

import { useEffect, useId, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, Pencil } from 'lucide-react'
import { signOut } from '@/app/actions'
import { useT } from '@/lib/i18n'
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

/** Each language is named in itself, so it stays readable whatever the app is set to. */
const languageOptions: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'vi', label: 'Tiếng Việt' },
]

function ProfileGroup() {
  const { t } = useT()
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
      setError(t('settings.nameError'))
      inputRef.current?.focus()
      return
    }
    setProfileName(next)
    setEditing(false)
    showToast(t('settings.nameUpdated'))
  }

  return (
    <SettingsGroup title={t('settings.profile')}>
      <div className="flex items-center gap-4 px-4 py-4">
        <FriendAvatar name={profileName} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-xl leading-[1.4] font-semibold">{profileName}</p>
          <p className="text-[14px] text-muted-foreground">{t('settings.howFriendsSeeYou')}</p>
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 px-4 py-4">
          <label htmlFor={inputId} className="text-[15px] font-medium">
            {t('common.name')}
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
              {t('common.save')}
            </Button>
            <Button variant="secondary" className="flex-1" onClick={() => setEditing(false)}>
              {t('common.cancel')}
            </Button>
          </div>
        </form>
      ) : (
        <ActionRow label={t('settings.editName')} icon={<Pencil aria-hidden />} onClick={startEditing} />
      )}
    </SettingsGroup>
  )
}

export function SettingsScreen() {
  const { t } = useT()
  const { language, setLanguage, hideBalances, setHideBalances, notifications, setNotification } = usePreferences()
  const { theme, setTheme } = useTheme()
  const { showToast } = useToast()
  const router = useRouter()
  const [isSigningOut, startSignOut] = useTransition()

  function handleSignOut() {
    if (isSigningOut) return
    startSignOut(async () => {
      const result = await signOut()
      if (result.ok) {
        router.replace('/login')
        router.refresh()
      } else {
        showToast(t('settings.signOutError'))
      }
    })
  }

  const themeOptions: { value: Theme; label: string }[] = [
    { value: 'light', label: t('theme.light') },
    { value: 'dark', label: t('theme.dark') },
    { value: 'system', label: t('theme.system') },
  ]

  return (
    <>
      <header>
        <h1 className="text-[34px] leading-tight font-bold">{t('settings.title')}</h1>
      </header>

      <ProfileGroup />

      <SettingsGroup title={t('settings.preferences')}>
        <ChoiceRow label={t('settings.language')}>
          <SegmentedControl
            label={t('settings.language')}
            options={languageOptions}
            value={language}
            onChange={setLanguage}
          />
        </ChoiceRow>
        <ChoiceRow label={t('settings.theme')}>
          <SegmentedControl label={t('settings.theme')} options={themeOptions} value={theme} onChange={setTheme} />
        </ChoiceRow>
        <ValueRow label={t('settings.currency')} value={t('settings.currencyValue')} />
      </SettingsGroup>

      <SettingsGroup title={t('settings.notifications')}>
        <ToggleRow
          label={t('settings.reminders')}
          description={t('settings.remindersDesc')}
          checked={notifications.reminders}
          onChange={(enabled) => setNotification('reminders', enabled)}
        />
        <ToggleRow
          label={t('settings.repayments')}
          description={t('settings.repaymentsDesc')}
          checked={notifications.repayments}
          onChange={(enabled) => setNotification('repayments', enabled)}
        />
        <ToggleRow
          label={t('settings.confirmations')}
          description={t('settings.confirmationsDesc')}
          checked={notifications.confirmations}
          onChange={(enabled) => setNotification('confirmations', enabled)}
        />
      </SettingsGroup>

      <SettingsGroup title={t('settings.privacy')}>
        <ToggleRow
          label={t('settings.hideBalances')}
          description={t('settings.hideBalancesDesc')}
          checked={hideBalances}
          onChange={setHideBalances}
        />
      </SettingsGroup>

      <SettingsGroup title={t('settings.about')}>
        <ValueRow label={t('settings.version')} value="1.0.0" />
        <ActionRow label={t('settings.terms')} onClick={() => showToast(t('settings.termsToast'))} />
        <ActionRow label={t('settings.privacyPolicy')} onClick={() => showToast(t('settings.privacyToast'))} />
      </SettingsGroup>

      <SettingsGroup title={t('settings.account')}>
        <ActionRow label={t('settings.signOut')} icon={<LogOut aria-hidden />} onClick={handleSignOut} chevron={false} />
      </SettingsGroup>
    </>
  )
}
