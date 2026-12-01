'use client'

import { MotionConfig } from 'motion/react'
import { Construction } from 'lucide-react'
import { DebtProvider } from '@/lib/store'
import { SheetProvider, sheetTitles, useSheets } from '@/lib/sheets'
import { ThemeProvider } from '@/lib/theme'
import { BottomNavigation } from './bottom-navigation'
import { BottomSheet } from './bottom-sheet'
import { EmptyState } from './empty-state'

function Shell({ children }: { children: React.ReactNode }) {
  const { sheet, closeSheet } = useSheets()

  return (
    <>
      <div inert={sheet !== null}>
        <main className="mx-auto min-h-dvh w-full max-w-[430px] px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-[calc(var(--nav-height)+var(--nav-offset)+24px+env(safe-area-inset-bottom))]">
          {children}
        </main>
        <BottomNavigation />
      </div>
      <BottomSheet open={sheet !== null} title={sheet ? sheetTitles[sheet] : ''} onClose={closeSheet}>
        <EmptyState
          icon={Construction}
          title="Form coming soon"
          description="This sheet will hold the form for this action."
        />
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
