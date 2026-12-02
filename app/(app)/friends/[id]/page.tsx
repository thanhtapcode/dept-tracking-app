import { FriendDetailScreen } from '@/components/friends/friend-detail-screen'

export default async function FriendDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <FriendDetailScreen id={id} />
}
