'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useDragControls } from 'motion/react'
import { X } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { GlassSurface } from './glass-surface'
import { IconButton } from './icon-button'

interface BottomSheetProps {
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
}

export function BottomSheet({ open, title, onClose, children }: BottomSheetProps) {
  const { t } = useT()
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const dragControls = useDragControls()
  const [keyboard, setKeyboard] = useState({ inset: 0, maxHeight: 0 })

  // Mobile keyboards shrink only the visual viewport, so lift the sheet and cap its height by hand.
  useEffect(() => {
    if (!open) return
    const viewport = window.visualViewport
    if (!viewport) return
    const update = () => {
      const inset = Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop))
      setKeyboard({ inset, maxHeight: Math.floor(Math.min(window.innerHeight * 0.85, viewport.height - 12)) })
    }
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const trigger = document.activeElement as HTMLElement | null
    panelRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      trigger?.focus?.()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ paddingBottom: keyboard.inset }}>
          <motion.div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="relative w-full max-w-[430px] outline-none"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 42 }}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose()
            }}
          >
            <GlassSurface
              className="flex max-h-[85dvh] min-h-[320px] flex-col rounded-t-[28px] rounded-b-none border-b-0 pb-[env(safe-area-inset-bottom)]"
              style={keyboard.maxHeight > 0 ? { maxHeight: keyboard.maxHeight } : undefined}
            >
              <div
                className="flex touch-none justify-center pt-3 pb-1"
                onPointerDown={(event) => dragControls.start(event)}
              >
                <span aria-hidden className="h-1.5 w-10 rounded-full bg-muted-foreground/40" />
              </div>
              <div className="flex items-center justify-between px-5 pt-1 pb-3">
                <h2 id={titleId} className="text-xl font-semibold">
                  {title}
                </h2>
                <IconButton label={t('common.close')} variant="ghost" onClick={onClose}>
                  <X aria-hidden />
                </IconButton>
              </div>
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6">{children}</div>
            </GlassSurface>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
