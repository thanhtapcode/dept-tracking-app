'use client'

import { useEffect, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'
import { useT } from '@/lib/i18n'
import { COUNT_DURATION, easeOut } from '@/lib/motion'
import { usePreferences } from '@/lib/preferences'
import { cn } from '@/lib/utils'

/** Blurs its content when "Hide balances" is on, and tells screen readers it is hidden. */
function Concealable({ className, children }: { className?: string; children: React.ReactNode }) {
  const { hideBalances } = usePreferences()
  const { t } = useT()
  return (
    <span className={cn('tabular-nums', className)}>
      <span
        aria-hidden={hideBalances || undefined}
        className={cn(
          'inline-block transition-[filter] duration-200',
          hideBalances && 'blur-[7px] select-none',
        )}
      >
        {children}
      </span>
      {hideBalances && <span className="sr-only">{t('common.amountHidden')}</span>}
    </span>
  )
}

export function Money({
  amount,
  signed,
  className,
}: {
  amount: number
  signed?: boolean
  className?: string
}) {
  const { money } = useT()
  return <Concealable className={className}>{money(amount, { signed })}</Concealable>
}

/** Counts from the previous value to the new one whenever `amount` changes. */
export function AnimatedMoney({
  amount,
  signed,
  className,
}: {
  amount: number
  signed?: boolean
  className?: string
}) {
  const { money } = useT()
  const reduceMotion = useReducedMotion()
  const [displayed, setDisplayed] = useState(amount)
  const current = useRef(amount)

  useEffect(() => {
    if (reduceMotion || current.current === amount) {
      current.current = amount
      setDisplayed(amount)
      return
    }
    const controls = animate(current.current, amount, {
      duration: COUNT_DURATION,
      ease: easeOut,
      onUpdate: (latest) => {
        current.current = latest
        setDisplayed(Math.round(latest))
      },
      onComplete: () => {
        current.current = amount
        setDisplayed(amount)
      },
    })
    return () => controls.stop()
  }, [amount, reduceMotion])

  return <Concealable className={className}>{money(displayed, { signed })}</Concealable>
}
