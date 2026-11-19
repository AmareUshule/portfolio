import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { SocialLinks } from '@/components/ui/SocialLinks'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { allPages } from '@/data/site'
import { cn } from '@/lib/cn'

function MenuPanel({ onClose, id }: { onClose: () => void; id: string }) {
  const ref = useFocusTrap<HTMLDivElement>(onClose)
  const reduce = useReducedMotion()

  return (
    <motion.div
      ref={ref}
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      className="fixed inset-0 z-50 flex flex-col bg-bg"
      initial={reduce ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className="flex h-16 items-center justify-between border-b border-border px-4">
        <span className="font-display text-lg font-semibold">Menu</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="inline-flex size-11 items-center justify-center rounded-control border border-border text-muted hover:border-accent hover:text-accent"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-4 py-6">
        <ul className="flex flex-col">
          {allPages.map((item) => (
            <li key={item.to} className="border-b border-border">
              <NavLink
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-14 items-center font-display text-2xl font-semibold',
                    isActive ? 'text-accent' : 'text-text',
                  )
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-border px-4 py-5">
        <SocialLinks />
      </div>
    </motion.div>
  )
}

export function MobileMenu({
  open,
  onClose,
  id,
}: {
  open: boolean
  onClose: () => void
  id: string
}) {
  return <AnimatePresence>{open && <MenuPanel onClose={onClose} id={id} />}</AnimatePresence>
}
