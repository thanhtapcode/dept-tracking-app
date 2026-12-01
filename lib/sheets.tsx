'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'

export type SheetKind = 'add-debt' | 'record-repayment' | 'add-friend'

export const sheetTitles: Record<SheetKind, string> = {
  'add-debt': 'Add debt',
  'record-repayment': 'Record repayment',
  'add-friend': 'Add friend',
}

interface SheetStore {
  sheet: SheetKind | null
  openSheet: (kind: SheetKind) => void
  closeSheet: () => void
}

const SheetContext = createContext<SheetStore | null>(null)

export function SheetProvider({ children }: { children: React.ReactNode }) {
  const [sheet, setSheet] = useState<SheetKind | null>(null)
  const openSheet = useCallback((kind: SheetKind) => setSheet(kind), [])
  const closeSheet = useCallback(() => setSheet(null), [])
  const value = useMemo(() => ({ sheet, openSheet, closeSheet }), [sheet, openSheet, closeSheet])
  return <SheetContext.Provider value={value}>{children}</SheetContext.Provider>
}

export function useSheets() {
  const context = useContext(SheetContext)
  if (!context) throw new Error('useSheets must be used inside SheetProvider')
  return context
}
