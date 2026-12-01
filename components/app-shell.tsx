'use client'

import { MotionConfig } from 'motion/react'
import { Construction } from 'lucide-react'
import { DebtProvider, useDebts } from '@/lib/store'
import { SheetProvider, sheetTitles, useSheets } from '@/lib/sheets'
import { ThemeProvider } from '@/lib/theme'
import { AddFriendForm } from './add-friend-form'
import { BottomNavigation } from './bottom-navigation'
import { BottomSheet } from './bottom-sheet'
import { EmptyState } from './empty-state'

function SheetContent() {
  const { displayedSheet, prefillFriendId } = useSheets()
  const { getFriend } = useDebts()

  if (displayedSheet === 'add-friend') return <AddFriendForm />

  const friend = prefillFriendId ? getFriend(prefillFriendId) : undefined
  return (
    <EmptyState
      icon={Construction}
      title="Form coming soon"
      description={
        friend ? `This form will be pre-filled with ${friend.fullName}.` : 'This sheet will hold the form for this action.'
      }
    />
  )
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
        <DebtProvider>
          <SheetProvider>
            <Shell>{children}</Shell>
          </SheetProvider>
        </DebtProvider>
      </ThemeProvider>
    </MotionConfig>
  )
}
