'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { translate, type Language, type TFn } from '@/locales'

type Mode = 'signIn' | 'signUp'

const inputClass =
  'h-12 w-full rounded-2xl border border-border bg-card px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring'

const MIN_PASSWORD_LENGTH = 8

// Sign-in hides whether an email exists; other failures the user can act on are shown.
function signInErrorMessage(error: { code?: string; status?: number }, t: TFn): string {
  if (error.code === 'email_not_confirmed') return t('auth.confirmEmailFirst')
  if (error.code === 'over_request_rate_limit' || error.status === 429) return t('auth.rateLimited')
  if (error.code === 'invalid_credentials') return t('auth.invalidCredentials')
  return t('common.saveFailed')
}

function signUpErrorMessage(error: { code?: string; status?: number }, t: TFn): string {
  if (error.code === 'over_email_send_rate_limit' || error.status === 429) return t('auth.rateLimited')
  if (error.code === 'weak_password') return t('auth.weakPassword', { min: MIN_PASSWORD_LENGTH })
  return t('auth.signUpFailed')
}

export function LoginForm({ language }: { language: Language }) {
  const router = useRouter()
  const t: TFn = (key, vars) => translate(language, key, vars)
  const [mode, setMode] = useState<Mode>('signIn')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)
  const isSignUp = mode === 'signUp'

  function switchMode() {
    setMode(isSignUp ? 'signIn' : 'signUp')
    setError(null)
    setNotice(null)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsPending(true)
    setError(null)
    setNotice(null)
    const supabase = createClient()

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name: name.trim() },
          emailRedirectTo:
            process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
        },
      })
      setIsPending(false)
      if (error) {
        console.error('Sign-up failed:', error)
        setError(signUpErrorMessage(error, t))
        return
      }
      if (data.session) {
        router.replace('/')
        router.refresh()
        return
      }
      setNotice(t('auth.checkInbox'))
      return
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setIsPending(false)
    if (error) {
      console.error('Sign-in failed:', error)
      setError(signInErrorMessage(error, t))
      return
    }
    router.replace('/')
    router.refresh()
  }

  return (
    <section className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-sm">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">
          {isSignUp ? t('auth.signUpTitle') : t('auth.welcomeTitle')}
        </h1>
        <p className="mt-1 text-[15px] text-muted-foreground">
          {isSignUp ? t('auth.signUpSubtitle') : t('auth.welcomeSubtitle')}
        </p>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" aria-describedby={error ? 'login-error' : undefined}>
        {isSignUp && (
          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="text-[15px] font-medium">
              {t('auth.nameLabel')}
            </label>
            <input
              id="name"
              name="name"
              autoComplete="name"
              required
              maxLength={40}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </div>
        )}

        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-[15px] font-medium">
            {t('auth.emailLabel')}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-[15px] font-medium">
            {t('auth.passwordLabel')}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            required
            minLength={isSignUp ? MIN_PASSWORD_LENGTH : undefined}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClass}
          />
        </div>

        {error && (
          <p id="login-error" role="alert" className="text-[14px] text-negative">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="text-[14px] text-muted-foreground">
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="h-12 rounded-2xl bg-primary text-base font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
        >
          {isPending ? t('auth.pleaseWait') : isSignUp ? t('auth.signUp') : t('auth.signIn')}
        </button>
      </form>

      <button
        type="button"
        onClick={switchMode}
        className="mt-5 w-full text-center text-[15px] text-muted-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring"
      >
        {isSignUp ? t('auth.haveAccount') : t('auth.noAccount')}
      </button>
    </section>
  )
}
