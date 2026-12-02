'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { friends as sampleFriends, transactions as sampleTransactions } from '@/data/mock'
import { LANGUAGE_COOKIE } from '@/lib/language-cookie'
import { createClient } from '@/lib/supabase/server'

export type ActionError =
  | 'not_authenticated'
  | 'validation'
  | 'not_found'
  | 'nothing_owed'
  | 'exceeds_balance'
  | 'already_requested'
  | 'already_friends'
  | 'failed'

export type ActionResult<T extends object = object> = ({ ok: true } & T) | { ok: false; error: ActionError }

const fail = (error: ActionError): { ok: false; error: ActionError } => ({ ok: false, error })

async function getContext() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return { supabase, user }
}

function refresh() {
  revalidatePath('/', 'layout')
}

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const amountSchema = z.number().int().positive().max(1_000_000_000_000)
const noteSchema = z
  .string()
  .trim()
  .max(200)
  .optional()
  .transform((note) => note || null)
const keySchema = z.string().min(8).max(100)

const friendSchema = z.object({
  name: z
    .string()
    .transform((name) => name.trim().replace(/\s+/g, ' '))
    .pipe(z.string().min(1).max(80)),
})

export async function addFriend(input: { name: string }): Promise<ActionResult<{ id: string }>> {
  const parsed = friendSchema.safeParse(input)
  if (!parsed.success) return fail('validation')

  const { supabase, user } = await getContext()
  if (!user) return fail('not_authenticated')

  const { data, error } = await supabase
    .from('friends')
    .insert({ owner_id: user.id, name: parsed.data.name })
    .select('id')
    .single()
  if (error || !data) return fail('failed')

  refresh()
  return { ok: true, id: data.id as string }
}

const transactionErrorCodes: [string, ActionError][] = [
  ['friend_not_found', 'not_found'],
  ['not_found', 'not_found'],
  ['not_editable', 'validation'],
  ['nothing_owed', 'nothing_owed'],
  ['exceeds_balance', 'exceeds_balance'],
]

/** Maps an exception raised by a shared-transaction function to an action error. */
function mapTransactionError(message: string): ActionError {
  return transactionErrorCodes.find(([code]) => message.includes(code))?.[1] ?? 'failed'
}

const debtSchema = z.object({
  friendId: z.uuid(),
  type: z.enum(['lent', 'borrowed']),
  amount: amountSchema,
  note: noteSchema,
  occurredOn: dateSchema,
  idempotencyKey: keySchema,
})

export async function addDebt(input: z.input<typeof debtSchema>): Promise<ActionResult> {
  const parsed = debtSchema.safeParse(input)
  if (!parsed.success) return fail('validation')
  const { friendId, type, amount, note, occurredOn, idempotencyKey } = parsed.data

  const { supabase, user } = await getContext()
  if (!user) return fail('not_authenticated')

  const { error } = await supabase.rpc('create_shared_debt', {
    p_friend_id: friendId,
    p_type: type,
    p_amount: amount,
    p_note: note,
    p_occurred_on: occurredOn,
    p_idempotency_key: idempotencyKey,
  })

  // 23505: this idempotency key was already saved, so a retry is a success.
  if (error && error.code !== '23505') return fail(mapTransactionError(error.message))

  refresh()
  return { ok: true }
}

const repaymentSchema = z.object({
  friendId: z.uuid(),
  amount: amountSchema,
  note: noteSchema,
  occurredOn: dateSchema,
  idempotencyKey: keySchema,
})

export async function recordRepayment(input: z.input<typeof repaymentSchema>): Promise<ActionResult> {
  const parsed = repaymentSchema.safeParse(input)
  if (!parsed.success) return fail('validation')
  const { friendId, amount, note, occurredOn, idempotencyKey } = parsed.data

  const { supabase, user } = await getContext()
  if (!user) return fail('not_authenticated')

  const { error } = await supabase.rpc('record_repayment', {
    p_friend_id: friendId,
    p_amount: amount,
    p_note: note,
    p_occurred_on: occurredOn,
    p_idempotency_key: idempotencyKey,
  })

  if (error) return fail(mapTransactionError(error.message))

  refresh()
  return { ok: true }
}

const sharedTransactionEditSchema = z.object({
  transactionId: z.uuid(),
  amount: amountSchema,
  note: noteSchema,
})

export async function updateSharedTransaction(
  input: z.input<typeof sharedTransactionEditSchema>,
): Promise<ActionResult> {
  const parsed = sharedTransactionEditSchema.safeParse(input)
  if (!parsed.success) return fail('validation')
  const { transactionId, amount, note } = parsed.data

  const { supabase, user } = await getContext()
  if (!user) return fail('not_authenticated')

  const { error } = await supabase.rpc('update_shared_transaction', {
    p_id: transactionId,
    p_amount: amount,
    p_note: note,
  })
  if (error) return fail(mapTransactionError(error.message))

  refresh()
  return { ok: true }
}

const sharedTransactionDeleteSchema = z.object({ transactionId: z.uuid() })

export async function deleteSharedTransaction(
  input: z.input<typeof sharedTransactionDeleteSchema>,
): Promise<ActionResult> {
  const parsed = sharedTransactionDeleteSchema.safeParse(input)
  if (!parsed.success) return fail('validation')

  const { supabase, user } = await getContext()
  if (!user) return fail('not_authenticated')

  const { error } = await supabase.rpc('delete_shared_transaction', { p_id: parsed.data.transactionId })
  if (error) return fail(mapTransactionError(error.message))

  refresh()
  return { ok: true }
}

const friendshipSchema = z.object({ friendId: z.uuid() })

export async function removeFriendship(input: z.input<typeof friendshipSchema>): Promise<ActionResult> {
  const parsed = friendshipSchema.safeParse(input)
  if (!parsed.success) return fail('validation')

  const { supabase, user } = await getContext()
  if (!user) return fail('not_authenticated')

  const { error } = await supabase.rpc('remove_friendship', { p_friend_id: parsed.data.friendId })
  if (error) return fail(mapTransactionError(error.message))

  refresh()
  return { ok: true }
}

const profileSchema = z.object({
  name: z
    .string()
    .transform((name) => name.trim().replace(/\s+/g, ' '))
    .pipe(z.string().min(1).max(40))
    .optional(),
  locale: z.enum(['en', 'vi']).optional(),
  hideBalances: z.boolean().optional(),
})

export async function updateProfile(input: z.input<typeof profileSchema>): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input)
  if (!parsed.success) return fail('validation')
  const { name, locale, hideBalances } = parsed.data

  const { supabase, user } = await getContext()
  if (!user) return fail('not_authenticated')

  const changes = {
    ...(name !== undefined && { name }),
    ...(locale !== undefined && { locale }),
    ...(hideBalances !== undefined && { hide_balances: hideBalances }),
  }
  if (Object.keys(changes).length === 0) return { ok: true }

  const { error } = await supabase.from('profiles').update(changes).eq('id', user.id)
  if (error) return fail('failed')

  if (locale) {
    const store = await cookies()
    store.set(LANGUAGE_COOKIE, locale, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  }

  refresh()
  return { ok: true }
}

export async function signOut(): Promise<ActionResult> {
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut()
  if (error) return fail('failed')
  return { ok: true }
}

const contactSchema = z.object({ contact: z.string().trim().min(3).max(254) })

export async function searchUserByContact(
  input: z.input<typeof contactSchema>,
): Promise<ActionResult<{ matches: { userId: string; displayName: string }[] }>> {
  const parsed = contactSchema.safeParse(input)
  if (!parsed.success) return fail('validation')

  const { supabase, user } = await getContext()
  if (!user) return fail('not_authenticated')

  const { data, error } = await supabase.rpc('find_user_by_contact', { contact: parsed.data.contact })
  if (error) return fail('failed')

  const matches = (data ?? []).map((row: { user_id: string; display_name: string | null }) => ({
    userId: row.user_id,
    displayName: row.display_name ?? '',
  }))
  return { ok: true, matches }
}

const requestTargetSchema = z.object({ userId: z.uuid() })

export async function sendFriendRequest(input: z.input<typeof requestTargetSchema>): Promise<ActionResult> {
  const parsed = requestTargetSchema.safeParse(input)
  if (!parsed.success) return fail('validation')

  const { supabase, user } = await getContext()
  if (!user) return fail('not_authenticated')

  if (parsed.data.userId === user.id) return fail('validation')

  const [{ data: existingFriend, error: friendError }, { data: acceptedRequest, error: acceptedError }] =
    await Promise.all([
      supabase
        .from('friends')
        .select('id')
        .eq('owner_id', user.id)
        .eq('linked_user_id', parsed.data.userId)
        .maybeSingle(),
      supabase
        .from('friend_requests')
        .select('id')
        .eq('status', 'accepted')
        .or(
          `and(from_user_id.eq.${user.id},to_user_id.eq.${parsed.data.userId}),and(from_user_id.eq.${parsed.data.userId},to_user_id.eq.${user.id})`,
        )
        .limit(1)
        .maybeSingle(),
    ])
  if (friendError || acceptedError) return fail('failed')
  if (existingFriend || acceptedRequest) return fail('already_friends')

  const { error } = await supabase
    .from('friend_requests')
    .insert({ from_user_id: user.id, to_user_id: parsed.data.userId })

  // 23505: a pending request already exists between these two people, in either direction.
  if (error) {
    if (error.code === '23505') return fail('already_requested')
    if (error.code === '23514') return fail('validation')
    return fail('failed')
  }

  refresh()
  return { ok: true }
}

const respondSchema = z.object({ requestId: z.uuid(), accept: z.boolean() })

export async function respondToFriendRequest(input: z.input<typeof respondSchema>): Promise<ActionResult> {
  const parsed = respondSchema.safeParse(input)
  if (!parsed.success) return fail('validation')

  const { supabase, user } = await getContext()
  if (!user) return fail('not_authenticated')

  if (parsed.data.accept) {
    const { error } = await supabase.rpc('accept_friend_request', { p_request_id: parsed.data.requestId })
    if (error) return fail(error.message.includes('not_found') ? 'not_found' : 'failed')
  } else {
    const { data, error } = await supabase
      .from('friend_requests')
      .update({ status: 'declined', responded_at: new Date().toISOString() })
      .eq('id', parsed.data.requestId)
      .eq('to_user_id', user.id)
      .eq('status', 'pending')
      .select('id')
      .maybeSingle()

    if (error) return fail('failed')
    if (!data) return fail('not_found')
  }

  refresh()
  return { ok: true }
}

const cancelSchema = z.object({ requestId: z.uuid() })

export async function cancelFriendRequest(input: z.input<typeof cancelSchema>): Promise<ActionResult> {
  const parsed = cancelSchema.safeParse(input)
  if (!parsed.success) return fail('validation')

  const { supabase, user } = await getContext()
  if (!user) return fail('not_authenticated')

  const { data, error } = await supabase
    .from('friend_requests')
    .delete()
    .eq('id', parsed.data.requestId)
    .eq('from_user_id', user.id)
    .eq('status', 'pending')
    .select('id')
    .maybeSingle()

  if (error) return fail('failed')
  if (!data) return fail('not_found')

  refresh()
  return { ok: true }
}

export type FriendRequestSummary = {
  id: string
  userId: string
  displayName: string
  createdAt: string
}

export type FriendRequestList = {
  incoming: FriendRequestSummary[]
  outgoing: FriendRequestSummary[]
}

/** Pending requests in both directions. Names come from profiles, so only the other person's name is shown. */
export async function listFriendRequests(): Promise<ActionResult<{ requests: FriendRequestList }>> {
  const { supabase, user } = await getContext()
  if (!user) return fail('not_authenticated')

  const { data: rows, error } = await supabase.rpc('list_friend_requests')
  if (error) return fail('failed')

  const requests: FriendRequestList = { incoming: [], outgoing: [] }

  for (const row of (rows ?? []) as {
    request_id: string
    sender_id: string
    recipient_id: string
    requested_at: string
    other_name: string
  }[]) {
    const incoming = row.recipient_id === user.id
    const userId = incoming ? row.sender_id : row.recipient_id
    requests[incoming ? 'incoming' : 'outgoing'].push({
      id: row.request_id,
      userId,
      displayName: row.other_name,
      createdAt: row.requested_at,
    })
  }

  return { ok: true, requests }
}

/** Fills an empty account with the demo friends. Does nothing if the user already has friends. */
export async function loadSampleData(): Promise<ActionResult> {
  const { supabase, user } = await getContext()
  if (!user) return fail('not_authenticated')

  const { count, error: countError } = await supabase.from('friends').select('id', { count: 'exact', head: true })
  if (countError) return fail('failed')
  if ((count ?? 0) > 0) {
    refresh()
    return { ok: true }
  }

  const friendIds = new Map(sampleFriends.map((friend) => [friend.id, randomUUID()]))

  const { error: friendsError } = await supabase.from('friends').insert(
    sampleFriends.map((friend) => ({
      id: friendIds.get(friend.id),
      owner_id: user.id,
      name: friend.fullName,
    })),
  )
  if (friendsError) return fail('failed')

  // A repayment moves a balance toward zero, which tells us who paid whom.
  const balances = new Map<string, number>()
  const rows = [...sampleTransactions]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((tx) => {
      const current = balances.get(tx.friendId) ?? 0
      let type: 'lent' | 'borrowed' | 'repayment_received' | 'repayment_sent'
      if (tx.type === 'lent') type = 'lent'
      else if (tx.type === 'borrowed') type = 'borrowed'
      else type = current >= 0 ? 'repayment_received' : 'repayment_sent'

      const delta = type === 'lent' || type === 'repayment_sent' ? tx.amount : -tx.amount
      balances.set(tx.friendId, current + delta)

      return {
        owner_id: user.id,
        friend_id: friendIds.get(tx.friendId),
        type,
        amount: tx.amount,
        note: tx.note ?? null,
        occurred_on: tx.date.slice(0, 10),
        created_at: tx.date,
        idempotency_key: `sample-${tx.id}`,
      }
    })

  const { error: transactionsError } = await supabase.from('transactions').insert(rows)
  if (transactionsError) return fail('failed')

  refresh()
  return { ok: true }
}
