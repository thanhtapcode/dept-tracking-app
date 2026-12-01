'use client'

import { MotionConfig } from 'motion/react'
import { PreferencesProvider } from '@/lib/preferences'
import { DebtProvider } from '@/lib/store'
import { SheetProvider, sheetTitles, useSheets } from '@/lib/sheets'
import { ThemeProvider } from '@/lib/theme'
import { ToastProvider } from '@/lib/toast'
import { AddDebtForm } from './add-debt-form'
import { AddFriendForm } from './add-friend-form'
import { BottomNavigation } from './bottom-navigation'
import { BottomSheet } from './bottom-sheet'
import { RecordRepaymentForm } from './record-repayment-form'

function SheetContent() {
  const { displayedSheet } = useSheets()

  if (displayedSheet === 'add-friend') return <AddFriendForm />
  if (displayedSheet === 'add-debt') return <AddDebtForm />
  if (displayedSheet === 'record-repayment') return <RecordRepaymentForm />
  return null
}

function Shell({ children }: { children: React.ReactNode }) {
  const { sheet, displayedSheet, closeSheet } = useSheets()

  return (
    <>
      <div inert={sheet !== null}>
        <main className="mx-auto min-h-dvh w-full max-w-[430px] px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-[calc(var(--nav-height)+var(--nav-offset)+24px+env(safe-area-inset-bottom))]">
          {children}
        </main>
        <BottomNavigation />
      </div>
      <BottomSheet open={sheet !== null} title={displayedSheet ? sheetTitles[displayedSheet] : ''} onClose={closeSheet}>
        <SheetContent />
      </BottomSheet>
    </>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <PreferencesProvider>
          <DebtProvider>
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
