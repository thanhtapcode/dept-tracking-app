import * as React from 'react'
import { cn } from '@/lib/utils'

/** Liquid Glass. Only for the floating nav, floating buttons, sheets and overlays. */
export function GlassSurface({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('glass', className)} {...props} />
}
