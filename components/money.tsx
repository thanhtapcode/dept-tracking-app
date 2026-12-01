'use client'

import { useEffect } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { formatMoney } from '@/lib/format'
import { usePreferences } from '@/lib/preferences'
import { cn } from '@/lib/utils'

/** Blurs its content when "Hide balances" is on, and tells screen readers it is hidden. */
function Concealable({ className, children }: { className?: string; children: React.ReactNode }) {
  const { hideBalances } = usePreferences()
  return (
    <span className={cn('tabular-nums', className)}>
      <span
        aria-hidden={hideBalances || undefined}
        className={cn(
          'inline-block transition-[filter] duration-300',
          hideBalances && 'blur-[7px] select-none',
        )}
      >
        {children}
      </span>
      {hideBalances && <span className="sr-only">Amount hidden</span>}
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
  return <Concealable className={className}>{formatMoney(amount, { signed })}</Concealable>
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
  const value = useMotionValue(amount)
  const reduceMotion = useReducedMotion()
  const text = useTransform(value, (v) => formatMoney(Math.round(v), { signed }))

  useEffect(() => {
    if (reduceMotion) {
      value.set(amount)
      return
    }
    const controls = animate(value, amount, { duration: 0.7, ease: [0.22, 1, 0.36, 1] })
    return () => controls.stop()
  }, [amount, reduceMotion, value])

  return (
    <Concealable className={className}>
      <motion.span>{text}</motion.span>
    </Concealable>
  )
}
