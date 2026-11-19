import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/** Short fade and 8px rise on route change. Mount with key={pathname} so it replays per page. */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className="flex-1"
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}
