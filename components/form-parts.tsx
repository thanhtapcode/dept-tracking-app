'use client'

import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export const textInputClass =
  'h-12 w-full rounded-2xl border border-border bg-card px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring'

export function FieldLabel({
  htmlFor,
  optional,
  children,
}: {
  htmlFor?: string
  optional?: boolean
  children: React.ReactNode
}) {
  const { t } = useT()
  return (
    <label htmlFor={htmlFor} className="text-[15px] font-medium">
      {children}
      {optional && <span className="font-normal text-muted-foreground"> {t('common.optional')}</span>}
    </label>
  )
}

export function FieldError({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="text-[14px] text-negative">
      {children}
    </p>
  )
}

/** Primary action pinned to the bottom of the scrolling sheet. */
export function SheetFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'sticky bottom-0 z-10 -mx-5 -mb-6 mt-1 bg-linear-to-t from-popover from-70% to-transparent px-5 pt-6 pb-6',
        className,
      )}
      {...props}
    />
  )
}
