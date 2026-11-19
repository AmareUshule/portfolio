import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds a subtle lift and accent border on hover. Use for cards that are, or contain, links. */
  interactive?: boolean
}

export function Card({ interactive = false, className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-card border border-border bg-surface p-6',
        interactive &&
          'transition duration-200 ease-out-soft hover:-translate-y-0.5 hover:border-accent/60',
        className,
      )}
      {...rest}
    />
  )
}
