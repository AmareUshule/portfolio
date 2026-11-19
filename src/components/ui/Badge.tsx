import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type BadgeVariant = 'tech' | 'category' | 'status' | 'placeholder'

const variants: Record<BadgeVariant, string> = {
  tech: 'border border-border bg-surface-2 font-mono text-text',
  category: 'bg-accent/10 font-mono text-accent uppercase tracking-wider',
  status: 'border border-accent/40 text-accent',
  placeholder: 'border border-dashed border-border text-muted',
}

export function Badge({
  variant = 'tech',
  children,
  className,
}: {
  variant?: BadgeVariant
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
