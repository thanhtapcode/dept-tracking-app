'use client'

import { useEffect } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'

export function Money({
  amount,
  signed,
  className,
}: {
  amount: number
  signed?: boolean
  className?: string
}) {
  return <span className={cn('tabular-nums', className)}>{formatMoney(amount, { signed })}</span>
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

  return <motion.span className={cn('tabular-nums', className)}>{text}</motion.span>
}
