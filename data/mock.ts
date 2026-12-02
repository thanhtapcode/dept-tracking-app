import type { Friend, Transaction } from '@/lib/types'

/** Seed rows are inserted by the database, so they carry no createdAt. */
type SampleTransaction = Omit<Transaction, 'createdAt'>

export const currentUser = { name: 'Thanh', fullName: 'Thanh' }

export const friends: Friend[] = [
  { id: 'minh', fullName: 'Nguyễn Văn Minh', name: 'Minh' },
  { id: 'an', fullName: 'Trần Thúy An', name: 'An' },
  { id: 'huy', fullName: 'Lê Quang Huy', name: 'Huy' },
  { id: 'linh', fullName: 'Phạm Thùy Linh', name: 'Linh' },
  { id: 'duc', fullName: 'Hoàng Minh Đức', name: 'Đức' },
  { id: 'ngoc', fullName: 'Võ Bảo Ngọc', name: 'Ngọc' },
]

const NOW = Date.now()
const HOUR = 3_600_000

function ago(days: number, hours = 0) {
  return new Date(NOW - (days * 24 + hours) * HOUR).toISOString()
}

/*
 * Resulting balances (positive = they owe you):
 *   Minh +500,000  Linh +1,200,000  Đức +750,000
 *   An   -250,000  Huy  -600,000
 *   Ngọc 0 (settled)
 */
export const transactions: SampleTransaction[] = [
  // Recent activity
  { id: 't01', friendId: 'minh', type: 'lent', amount: 500_000, date: ago(0, 3), note: 'Lunch', status: 'pending' },
  { id: 't02', friendId: 'linh', type: 'repayment', amount: 200_000, date: ago(1, 2), status: 'confirmed', confirmedAt: ago(0, 20) },
  { id: 't03', friendId: 'huy', type: 'borrowed', amount: 300_000, date: ago(2, 1), note: 'Dinner', status: 'confirmed', confirmedAt: ago(1, 14) },
  { id: 't04', friendId: 'linh', type: 'lent', amount: 1_000_000, date: ago(3), note: 'Concert tickets', status: 'confirmed', confirmedAt: ago(2, 6) },

  // Older history
  { id: 't05', friendId: 'an', type: 'repayment', amount: 150_000, date: ago(8), status: 'confirmed', confirmedAt: ago(7, 20) },
  { id: 't06', friendId: 'linh', type: 'lent', amount: 400_000, date: ago(12), note: 'Dinner', status: 'confirmed' },
  { id: 't07', friendId: 'huy', type: 'repayment', amount: 200_000, date: ago(15), status: 'confirmed' },
  { id: 't08', friendId: 'an', type: 'borrowed', amount: 400_000, date: ago(19), note: 'Taxi', status: 'confirmed' },
  { id: 't09', friendId: 'minh', type: 'repayment', amount: 200_000, date: ago(21), status: 'confirmed' },
  { id: 't10', friendId: 'duc', type: 'repayment', amount: 250_000, date: ago(24), status: 'confirmed' },
  { id: 't11', friendId: 'minh', type: 'lent', amount: 200_000, date: ago(27), note: 'Taxi', status: 'confirmed' },
  { id: 't12', friendId: 'huy', type: 'borrowed', amount: 500_000, date: ago(33), note: 'Concert tickets', status: 'confirmed' },
  { id: 't13', friendId: 'duc', type: 'lent', amount: 1_000_000, date: ago(45), note: 'Weekend trip', status: 'confirmed' },

  // Ngọc: everything has been paid back
  { id: 't14', friendId: 'ngoc', type: 'lent', amount: 300_000, date: ago(52), note: 'Hotpot night', status: 'confirmed' },
  { id: 't15', friendId: 'ngoc', type: 'repayment', amount: 300_000, date: ago(47), status: 'confirmed' },
  { id: 't16', friendId: 'ngoc', type: 'borrowed', amount: 100_000, date: ago(24), note: 'Movie tickets', status: 'disputed' },
  { id: 't17', friendId: 'ngoc', type: 'repayment', amount: 100_000, date: ago(20), status: 'confirmed' },
]
