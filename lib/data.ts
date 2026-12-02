import { cache } from 'react'
import { redirect } from 'next/navigation'
import { maskPhone } from './phone'
import { createClient } from './supabase/server'
import type { AppData, FriendRow, ProfileRow, TransactionRow } from './types'

const getSupabase = cache(createClient)

export const getUser = cache(async () => {
  const supabase = await getSupabase()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
})

/** The signed-in user's profile, or null when signed out. Creates a missing row. */
export const getOptionalProfile = cache(async (): Promise<(ProfileRow & { maskedPhone: string }) | null> => {
  const user = await getUser()
  if (!user) return null

  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('profiles')
    .select('name, locale, currency, hide_balances')
    .eq('id', user.id)
    .maybeSingle()
  if (error) throw new Error(`Could not load profile: ${error.message}`)

  const maskedPhone = maskPhone(user.phone)
  if (data) return { ...(data as ProfileRow), maskedPhone }

  const name = typeof user.user_metadata?.name === 'string' ? user.user_metadata.name : ''
  const { error: insertError } = await supabase
    .from('profiles')
    .upsert({ id: user.id, name }, { onConflict: 'id', ignoreDuplicates: true })
  if (insertError) throw new Error(`Could not create profile: ${insertError.message}`)

  return { name, locale: 'en', currency: 'VND', hide_balances: false, maskedPhone }
})

export const getAppData = cache(async (): Promise<AppData> => {
  const user = await getUser()
  if (!user) redirect('/login')

  const profile = await getOptionalProfile()
  if (!profile) redirect('/login')

  const supabase = await getSupabase()
  const [friends, balances, transactions] = await Promise.all([
    supabase.from('friends').select('id, name, created_at').order('created_at', { ascending: true }),
    supabase.from('friend_balances').select('friend_id, balance'),
    supabase
      .from('transactions')
      .select('id, friend_id, type, amount, note, occurred_on, status, created_at')
      .is('deleted_at', null)
      .order('occurred_on', { ascending: false })
      .order('created_at', { ascending: false }),
  ])

  const failure = friends.error ?? balances.error ?? transactions.error
  if (failure) throw new Error(`Could not load your data: ${failure.message}`)

  const { maskedPhone, ...profileRow } = profile

  return {
    profile: profileRow,
    maskedPhone,
    friends: (friends.data ?? []) as FriendRow[],
    balances: Object.fromEntries(
      (balances.data ?? []).map((row) => [row.friend_id as string, Number(row.balance)]),
    ),
    transactions: (transactions.data ?? []) as TransactionRow[],
  }
})
