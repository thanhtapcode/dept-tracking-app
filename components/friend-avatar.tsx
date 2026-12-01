import { getInitials } from '@/lib/format'
import { cn } from '@/lib/utils'

const hues = [155, 215, 75, 320, 30]

function hueFor(name: string) {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hues[hash % hues.length]
}

const sizes = {
  sm: 'size-10 text-[15px]',
  md: 'size-11 text-base',
  lg: 'size-14 text-xl',
  xl: 'size-24 text-4xl',
}

export function FriendAvatar({
  name,
  size = 'md',
  className,
}: {
  name: string
  size?: keyof typeof sizes
  className?: string
}) {
  const hue = hueFor(name)
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold',
        sizes[size],
        className,
      )}
      style={{
        backgroundColor: `oklch(var(--avatar-bg-l) 0.06 ${hue})`,
        color: `oklch(var(--avatar-fg-l) 0.1 ${hue})`,
      }}
    >
      {getInitials(name)}
    </span>
  )
}
