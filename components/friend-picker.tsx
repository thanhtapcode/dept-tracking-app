'use client'

import { useId, useState } from 'react'
import { Search } from 'lucide-react'
import { normalizeText } from '@/lib/format'
import { useT } from '@/lib/i18n'
import type { Friend } from '@/lib/types'
import { cn } from '@/lib/utils'
import { FriendAvatar } from './friend-avatar'
import { SearchInput } from './search-input'

export function FriendPicker({
  friends,
  value,
  onChange,
  caption,
  isDisabled,
}: {
  friends: Friend[]
  value: string | null
  onChange: (friendId: string) => void
  caption?: (friend: Friend) => string
  isDisabled?: (friend: Friend) => boolean
}) {
  const { t } = useT()
  const labelId = useId()
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')

  const needle = normalizeText(query.trim())
  const visible = needle ? friends.filter((friend) => normalizeText(friend.fullName).includes(needle)) : friends

  function toggleSearch() {
    setSearching((open) => !open)
    setQuery('')
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span id={labelId} className="text-[15px] font-medium">
          {t('friendPicker.label')}
        </span>
        <button
          type="button"
          aria-pressed={searching}
          onClick={toggleSearch}
          className="-mr-2 flex h-11 items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-primary outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Search aria-hidden className="size-4" />
          {t('common.search')}
        </button>
      </div>

      {searching && (
        <SearchInput
          autoFocus
          value={query}
          onChange={setQuery}
          label={t('friends.search')}
          placeholder={t('friends.search')}
        />
      )}

      {visible.length === 0 ? (
        <p className="py-3 text-[14px] text-muted-foreground">
          {t('friendPicker.noMatch', { query: query.trim() })}
        </p>
      ) : (
        <div
          role="radiogroup"
          aria-labelledby={labelId}
          className="-mx-5 flex gap-1 overflow-x-auto px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {visible.map((friend) => {
            const selected = friend.id === value
            const disabled = isDisabled?.(friend) ?? false
            const captionText = caption?.(friend)
            return (
              <button
                key={friend.id}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled}
                onClick={() => onChange(friend.id)}
                className={cn(
                  'flex min-h-[44px] w-[84px] shrink-0 flex-col items-center gap-1 rounded-2xl border-2 px-1 py-2.5 outline-none transition-[background-color,border-color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
                  selected ? 'border-primary bg-primary/10' : 'border-transparent hover:bg-secondary',
                )}
              >
                <FriendAvatar name={friend.fullName} size="md" />
                <span className="max-w-full truncate text-[14px] leading-[1.4] font-medium">{friend.name}</span>
                {captionText !== undefined && (
                  <span className="max-w-full truncate text-xs leading-[1.4] text-muted-foreground">{captionText}</span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
