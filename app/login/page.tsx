import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { LoginForm } from '@/components/login/login-form'
import { LANGUAGE_COOKIE } from '@/lib/language-cookie'

export const metadata: Metadata = {
  title: 'Sign in — Due',
  description: 'Sign in to keep track of money you lend, borrow and repay between friends.',
}

export default async function LoginPage() {
  const cookieStore = await cookies()
  const language = cookieStore.get(LANGUAGE_COOKIE)?.value === 'vi' ? 'vi' : 'en'

  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-10">
      <LoginForm language={language} />
    </main>
  )
}
