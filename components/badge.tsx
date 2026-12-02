'use client'

import { AlertTriangle, Check, Clock } from 'lucide-react'
import { useT } from '@/lib/i18n'
import type { TransactionStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

const statusStyles: Record<TransactionStatus, { icon: typeof Check; badge: string; iconColor: string }> = {
  pending: { icon: Clock, badge: 'bg-warning/20', iconColor: 'text-warning' },
  confirmed: { icon: Check, badge: 'bg-positive/15', iconColor: 'text-positive' },
  disputed: { icon: AlertTriangle, badge: 'bg-negative/15', iconColor: 'text-negative' },
}

export function Badge({ status, className }: { status: TransactionStatus; className?: string }) {
  const { t } = useT()
  const { icon: Icon, badge, iconColor } = statusStyles[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full py-0.5 pr-2 pl-1.5 text-[13px] font-medium leading-5 text-foreground',
        badge,
        className,
      )}
    >
      <Icon aria-hidden className={cn('size-3.5', iconColor)} strokeWidth={2.5} />
      {t(`status.${status}`)}
    </span>
  )
}
