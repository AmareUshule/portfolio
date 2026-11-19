import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Container'
import { cn } from '@/lib/cn'

/** Standard vertical rhythm: 64px on mobile, 96px on desktop. */
export function Section({
  children,
  className,
  id,
  labelledBy,
}: {
  children: ReactNode
  className?: string
  id?: string
  labelledBy?: string
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn('py-16 md:py-24', className)}>
      <Container>{children}</Container>
    </section>
  )
}
