import type { Metadata } from 'next'
import { LoginForm } from '@/components/login/login-form'

export const metadata: Metadata = {
  title: 'Sign in — Due',
  description: 'Sign in to keep track of money you lend, borrow and repay between friends.',
}

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-10">
      <LoginForm />
    </main>
  )
}
