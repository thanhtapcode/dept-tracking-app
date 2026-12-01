import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
  className,
}: {
  icon: LucideIcon
  title: string
  description?: string
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center gap-3 px-6 py-12 text-center', className)}>
      <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
        <Icon aria-hidden className="size-6" />
      </span>
      <h2 className="text-xl font-semibold text-balance">{title}</h2>
      {description && <p className="max-w-[28ch] text-[15px] leading-relaxed text-pretty text-muted-foreground">{description}</p>}
      {children}
    </div>
  )
}
