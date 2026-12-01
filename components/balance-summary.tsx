'use client'

import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import type { Totals } from '@/lib/balances'
import { AnimatedMoney } from './money'

export function BalanceSummary({ totals }: { totals: Totals }) {
  const { net, owedToYou, youOwe } = totals
  const summary =
    net > 0 ? 'More is owed to you than you owe' : net < 0 ? 'You owe more than is owed to you' : 'You are all settled up'

  return (
    <section aria-labelledby="net-balance-label" className="rounded-[20px] border border-border bg-card p-5">
      <p id="net-balance-label" className="text-sm font-medium text-muted-foreground">
        Net balance
      </p>
      <p className="mt-1 text-[44px] leading-[1.1] font-bold tracking-tight">
        <AnimatedMoney amount={net} signed />
      </p>
      <p className="mt-1 text-[13px] text-muted-foreground">{summary}</p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-secondary p-3.5">
          <p className="flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground">
            <ArrowDownLeft aria-hidden className="size-4 text-positive" strokeWidth={2.5} />
            You&apos;re owed
          </p>
          <p className="mt-1.5 text-[19px] leading-tight font-semibold">
            <AnimatedMoney amount={owedToYou} />
          </p>
        </div>
        <div className="rounded-2xl bg-secondary p-3.5">
          <p className="flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground">
            <ArrowUpRight aria-hidden className="size-4 text-negative" strokeWidth={2.5} />
            You owe
          </p>
          <p className="mt-1.5 text-[19px] leading-tight font-semibold">
            <AnimatedMoney amount={youOwe} />
          </p>
        </div>
      </div>
    </section>
  )
}
