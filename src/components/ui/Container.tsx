import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

/** Centers content at a 1200px max width with responsive gutters. */
export function Container({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mx-auto w-full max-w-[1200px] px-4 md:px-6', className)} {...rest} />
}
