'use client'

import { MotionConfig } from 'motion/react'
import { useT } from '@/lib/i18n'
import { PreferencesProvider } from '@/lib/preferences'
import { DebtProvider } from '@/lib/store'
import { SheetProvider, sheetTitleKeys, useSheets } from '@/lib/sheets'
import { ThemeProvider } from '@/lib/theme'
import type { AppData } from '@/lib/types'
import { ToastProvider } from '@/lib/toast'
import { AddDebtForm } from './add-debt-form'
import { EditDebtForm } from './edit-debt-form'
import { AddFriendForm } from './add-friend-form'
import { BottomNavigation } from './bottom-navigation'
import { BottomSheet } from './bottom-sheet'
import { NotificationsRealtime } from './notifications/notifications-realtime'
import { NudgeSheet } from './nudge-sheet'
import { RecordRepaymentForm } from './record-repayment-form'
import { Sidebar } from './sidebar'

function SheetContent() {
  const { displayedSheet } = useSheets()

  if (displayedSheet === 'add-friend') return <AddFriendForm />
  if (displayedSheet === 'add-debt') return <AddDebtForm />
  if (displayedSheet === 'edit-debt') return <EditDebtForm />
  if (displayedSheet === 'record-repayment') return <RecordRepaymentForm />
  if (displayedSheet === 'nudge') return <NudgeSheet />
  return null
}

function Shell({ children }: { children: React.ReactNode }) {
  const { sheet, displayedSheet, closeSheet } = useSheets()
  const { t } = useT()

  return (
    <>
      <NotificationsRealtime />
      <div inert={sheet !== null}>
        <Sidebar />
        <div className="lg:pl-[var(--sidebar-width)]">
          <main className="mx-auto min-h-dvh w-full max-w-[430px] px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-[calc(var(--nav-height)+var(--nav-offset)+24px+env(safe-area-inset-bottom))] lg:max-w-[720px] lg:px-8 lg:pt-12 lg:pb-16">
            {children}
          </main>
        </div>
        <BottomNavigation />
      </div>
      <BottomSheet
        open={sheet !== null}
        title={displayedSheet ? t(sheetTitleKeys[displayedSheet]) : ''}
        onClose={closeSheet}
      >
        <SheetContent />
      </BottomSheet>
    </>
  )
}

export function AppShell({ children, data }: { children: React.ReactNode; data: AppData }) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <PreferencesProvider profile={data.profile}>
          <DebtProvider friends={data.friends} transactions={data.transactions}>
            <SheetProvider>
              <ToastProvider>
                <Shell>{children}</Shell>
              </ToastProvider>
            </SheetProvider>
          </DebtProvider>
        </PreferencesProvider>
      </ThemeProvider>
    </MotionConfig>
  )
}
