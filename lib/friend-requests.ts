import { listFriendRequests } from '@/app/actions'

export const FRIEND_REQUESTS_KEY = 'friend-requests'

export async function fetchFriendRequests() {
  const result = await listFriendRequests()
  if (!result.ok) throw new Error(result.error)
  return result.requests
}
