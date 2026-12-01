'use client'

import { formatAmountInput, parseAmountInput } from '@/lib/amount'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function AmountField({
  value,
  onChange,
  onBlur,
  inputRef,
  invalid,
  describedBy,
  label,
}: {
  value: number
  onChange: (value: number) => void
  onBlur?: () => void
  inputRef?: React.Ref<HTMLInputElement>
  invalid?: boolean
  describedBy?: string
  label?: string
}) {
  const { t, locale } = useT()
  return (
    <div
      className={cn(
        'flex items-center gap-1.5 rounded-3xl border bg-card px-5 py-3 focus-within:ring-2 focus-within:ring-ring',
        invalid ? 'border-negative' : 'border-border',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'text-[48px] leading-none font-semibold',
          value > 0 ? 'text-foreground' : 'text-muted-foreground/60',
        )}
      >
        ₫
      </span>
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        enterKeyHint="done"
        autoComplete="off"
        aria-label={label ?? t('amount.label')}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        placeholder="0"
        value={formatAmountInput(value, locale)}
        onChange={(event) => onChange(parseAmountInput(event.target.value))}
        onBlur={onBlur}
        className="h-14 min-w-0 flex-1 bg-transparent text-[48px] leading-none font-semibold tabular-nums outline-none placeholder:text-muted-foreground/60"
      />
    </div>
  )
}

const quickAmounts = [50_000, 100_000, 200_000, 500_000]

export function QuickAmounts({
  value,
  onPick,
  max,
}: {
  value: number
  onPick: (amount: number) => void
  /** Chips above this are disabled. */
  max?: number
}) {
  const { t, money } = useT()
  return (
    <div role="group" aria-label={t('amount.quick')} className="grid grid-cols-4 gap-2">
      {quickAmounts.map((amount) => {
        const selected = amount === value
        return (
          <button
            key={amount}
            type="button"
            aria-pressed={selected}
            aria-label={money(amount)}
            disabled={max !== undefined && amount > max}
            onClick={() => onPick(amount)}
            className={cn(
              'h-11 rounded-full border text-[15px] font-medium outline-none transition-[background-color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40',
              selected
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-foreground hover:bg-secondary',
            )}
          >
            {amount / 1000}k
          </button>
        )
      })}
    </div>
  )
}
