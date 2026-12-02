'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleCheck } from 'lucide-react'
import { GlassSurface } from '@/components/glass-surface'

interface ToastStore {
  showToast: (message: string) => void
}

const ToastContext = createContext<ToastStore | null>(null)

const TOAST_DURATION = 3600

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const counter = useRef(0)

  const showToast = useCallback((message: string) => {
    window.clearTimeout(timer.current)
    counter.current += 1
    setToast({ id: counter.current, message })
    timer.current = window.setTimeout(() => setToast(null), TOAST_DURATION)
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const value = useMemo(() => ({ showToast }), [showToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--nav-height)+var(--nav-offset)+env(safe-area-inset-bottom)+12px)] z-[60] mx-auto flex max-w-[430px] justify-center px-4 lg:bottom-8 lg:left-[var(--sidebar-width)] lg:max-w-none"
      >
        <AnimatePresence mode="wait">
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 500, damping: 36 }}
            >
              <GlassSurface className="flex items-center gap-2.5 rounded-full py-3 pr-5 pl-4 text-[15px] font-medium">
                <CircleCheck aria-hidden className="size-5 shrink-0 text-primary" />
                <span>{toast.message}</span>
              </GlassSurface>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside ToastProvider')
  return context
}
