'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'

export type SheetKind = 'add-debt' | 'record-repayment' | 'add-friend'

export const sheetTitles: Record<SheetKind, string> = {
  'add-debt': 'Add debt',
  'record-repayment': 'Record repayment',
  'add-friend': 'Add friend',
}

interface SheetState {
  open: boolean
  kind: SheetKind | null
  friendId: string | null
}

interface SheetStore {
  /** The open sheet, or null when closed. */
  sheet: SheetKind | null
  /** The last opened sheet; stays set while the closing animation plays. */
  displayedSheet: SheetKind | null
  /** Friend the sheet should be pre-filled with. */
  prefillFriendId: string | null
  openSheet: (kind: SheetKind, options?: { friendId?: string }) => void
  closeSheet: () => void
}

const SheetContext = createContext<SheetStore | null>(null)

export function SheetProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SheetState>({ open: false, kind: null, friendId: null })

  const openSheet = useCallback(
    (kind: SheetKind, options?: { friendId?: string }) =>
      setState({ open: true, kind, friendId: options?.friendId ?? null }),
    [],
  )
  const closeSheet = useCallback(() => setState((prev) => ({ ...prev, open: false })), [])

  const value = useMemo<SheetStore>(
    () => ({
      sheet: state.open ? state.kind : null,
      displayedSheet: state.kind,
      prefillFriendId: state.friendId,
      openSheet,
      closeSheet,
    }),
    [state, openSheet, closeSheet],
  )
  return <SheetContext.Provider value={value}>{children}</SheetContext.Provider>
}

export function useSheets() {
  const context = useContext(SheetContext)
  if (!context) throw new Error('useSheets must be used inside SheetProvider')
  return context
}
