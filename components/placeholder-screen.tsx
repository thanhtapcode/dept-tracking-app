import type { LucideIcon } from 'lucide-react'
import { EmptyState } from './empty-state'

export function PlaceholderScreen({
  title,
  icon,
  description,
}: {
  title: string
  icon: LucideIcon
  description: string
}) {
  return (
    <>
      <h1 className="text-[30px] leading-tight font-semibold">{title}</h1>
      <EmptyState icon={icon} title="Coming soon" description={description} className="mt-10" />
    </>
  )
}
