'use client'

import { useId } from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/** iOS-style grouped list on a solid surface. */
export function SettingsGroup({
  title,
  footer,
  children,
}: {
  title: string
  footer?: string
  children: React.ReactNode
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="mt-8">
      <h2 id={id} className="mb-2 px-4 text-[13px] font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
      <div className="divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-card">{children}</div>
      {footer && <p className="mt-2 px-4 text-[13px] leading-snug text-muted-foreground">{footer}</p>}
    </section>
  )
}

const rowClass = 'flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left'

export function ValueRow({ label, value }: { label: string; value: string }) {
  return (
    <div className={rowClass}>
      <span className="flex-1 text-base">{label}</span>
      <span className="text-base text-muted-foreground">{value}</span>
    </div>
  )
}

export function ActionRow({
  label,
  icon,
  onClick,
  chevron = true,
}: {
  label: string
  icon?: React.ReactNode
  onClick: () => void
  chevron?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(rowClass, 'outline-none transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset')}
    >
      {icon && <span className="text-primary [&_svg]:size-5">{icon}</span>}
      <span className="flex-1 text-base">{label}</span>
      {chevron && <ChevronRight aria-hidden className="size-5 text-muted-foreground" />}
    </button>
  )
}

/** A full-width row that acts as one switch, so the whole row is the tap target. */
export function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const labelId = useId()
  const descriptionId = useId()
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelId}
      aria-describedby={description ? descriptionId : undefined}
      onClick={() => onChange(!checked)}
      className={cn(rowClass, 'py-3 outline-none transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset')}
    >
      <span className="min-w-0 flex-1">
        <span id={labelId} className="block text-base">
          {label}
        </span>
        {description && (
          <span id={descriptionId} className="mt-0.5 block text-[14px] leading-snug text-pretty text-muted-foreground">
            {description}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className={cn(
          'relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-200',
          checked ? 'bg-primary' : 'bg-border',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 size-7 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out',
            checked ? 'translate-x-5' : 'translate-x-0',
          )}
        />
      </span>
    </button>
  )
}

/** A row with a label above a full-width control, for choices with several options. */
export function ChoiceRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 px-4 py-3">
      <span className="text-base">{label}</span>
      {children}
    </div>
  )
}
