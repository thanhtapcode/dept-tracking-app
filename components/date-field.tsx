'use client'

import { CalendarDays } from 'lucide-react'
import { describeInputDate, toInputDate } from '@/lib/dates'
import { useT } from '@/lib/i18n'

/** Shows "Today" and opens the native date picker when tapped. */
export function DateField({
  value,
  onChange,
  min,
}: {
  value: string
  onChange: (value: string) => void
  /** Earliest selectable day, "yyyy-mm-dd". */
  min?: string
}) {
  const { t, locale } = useT()
  const today = toInputDate(new Date())

  return (
    <div className="relative flex h-12 items-center justify-between rounded-2xl border border-border bg-card px-4 focus-within:ring-2 focus-within:ring-ring">
      <span className="text-[15px] font-medium">{t('common.date')}</span>
      <span className="flex items-center gap-2 text-[15px] text-muted-foreground">
        {describeInputDate(value, { t, locale })}
        <CalendarDays aria-hidden className="size-[18px]" />
      </span>
      <input
        type="date"
        aria-label={t('common.date')}
        value={value}
        min={min}
        max={today}
        onChange={(event) => event.target.value && onChange(event.target.value)}
        onClick={(event) => {
          try {
            event.currentTarget.showPicker?.()
          } catch {
            // Some browsers only allow the picker from the built-in icon.
          }
        }}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </div>
  )
}
