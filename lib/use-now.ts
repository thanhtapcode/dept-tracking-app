'use client'

import { useEffect, useState } from 'react'

/** Current time, refreshed on mount and every minute so relative labels stay accurate. */
export function useNow() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(id)
  }, [])

  return now
}
