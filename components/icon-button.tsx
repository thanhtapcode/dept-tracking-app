import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const iconButtonVariants = cva(
  'inline-flex shrink-0 items-center justify-center rounded-full outline-none transition-[transform,background-color] duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5',
  {
    variants: {
      variant: {
        secondary: 'border border-border bg-card text-foreground hover:bg-secondary',
        ghost: 'text-foreground hover:bg-secondary',
        primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
        glass: 'glass text-foreground',
      },
      size: {
        md: 'size-11',
        lg: 'size-14 [&_svg]:size-6',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
)

export interface IconButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'>,
    VariantProps<typeof iconButtonVariants> {
  /** Accessible name; icon-only buttons always need one. */
  label: string
}

export function IconButton({ label, className, variant, size, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(iconButtonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
