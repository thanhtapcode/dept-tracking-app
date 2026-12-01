'use client'

import { motion } from 'motion/react'
import { SCREEN_DURATION, easeOut } from '@/lib/motion'

/** Re-mounts on every navigation, so each screen fades in and slides up 8px. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: SCREEN_DURATION, ease: easeOut }}
    >
      {children}
    </motion.div>
  )
}
