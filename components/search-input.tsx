'use client'

import { Search, X } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { IconButton } from './icon-button'

export function SearchInput({
  value,
  onChange,
  label,
  placeholder,
  className,
  autoFocus,
}: {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder?: string
  className?: string
  autoFocus?: boolean
}) {
  const { t } = useT()
  return (
    <div className={cn('relative', className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        placeholder={placeholder}
        autoComplete="off"
        autoFocus={autoFocus}
        spellCheck={false}
        className="h-12 w-full rounded-full border border-border bg-card pr-12 pl-12 text-base text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <IconButton
          label={t('common.clearSearch')}
          variant="ghost"
          className="absolute top-1/2 right-0.5 size-11 -translate-y-1/2"
          onClick={() => onChange('')}
        >
          <X aria-hidden />
        </IconButton>
      )}
    </div>
  )
}
