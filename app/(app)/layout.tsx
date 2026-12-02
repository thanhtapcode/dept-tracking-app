import { AppShell } from '@/components/app-shell'
import { getAppData } from '@/lib/data'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const data = await getAppData()
  return <AppShell data={data}>{children}</AppShell>
}
