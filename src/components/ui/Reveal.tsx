import { useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { isInitialLoad } from '@/lib/firstLoad'

/** Fades and lifts its children into view once. Skips the animation for reduced-motion users. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  // Captured once so the element type never changes after mount (no remount, no flicker).
  const [skip] = useState(isInitialLoad)

  if (reduce || skip) return <div className={className}>{children}</div>

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.3, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}
