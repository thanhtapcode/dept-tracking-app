'use client'

import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import type { Totals } from '@/lib/balances'
import { useT } from '@/lib/i18n'
import { AnimatedMoney } from './money'

export function BalanceSummary({ totals }: { totals: Totals }) {
  const { t } = useT()
  const { net, owedToYou, youOwe } = totals
  const summary = net > 0 ? t('summary.positive') : net < 0 ? t('summary.negative') : t('summary.even')

  return (
    <section aria-labelledby="net-balance-label" className="rounded-[20px] border border-border bg-card p-5">
      <p id="net-balance-label" className="text-sm font-medium text-muted-foreground">
        {t('summary.net')}
      </p>
      <p className="mt-1 text-[44px] leading-[1.1] font-bold tracking-tight max-[359px]:text-[36px]">
        <AnimatedMoney amount={net} signed />
      </p>
      <p className="mt-1 text-[13px] text-muted-foreground">{summary}</p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="min-w-0 rounded-2xl bg-secondary p-3.5">
          <p className="flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground">
            <ArrowDownLeft aria-hidden className="size-4 shrink-0 text-positive" strokeWidth={2.5} />
            {t('summary.owedToYou')}
          </p>
          <p className="mt-1.5 text-[19px] leading-tight font-semibold max-[359px]:text-[17px]">
            <AnimatedMoney amount={owedToYou} />
          </p>
        </div>
        <div className="min-w-0 rounded-2xl bg-secondary p-3.5">
          <p className="flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground">
            <ArrowUpRight aria-hidden className="size-4 shrink-0 text-negative" strokeWidth={2.5} />
            {t('summary.youOwe')}
          </p>
          <p className="mt-1.5 text-[19px] leading-tight font-semibold max-[359px]:text-[17px]">
            <AnimatedMoney amount={youOwe} />
          </p>
        </div>
      </div>
    </section>
  )
}
