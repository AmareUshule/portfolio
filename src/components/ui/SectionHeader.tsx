import { cn } from '@/lib/cn'

interface SectionHeaderProps {
  eyebrow?: string
  title: string
  description?: string
  /** Use 'h1' for the main heading of a page, 'h2' (default) inside pages. */
  as?: 'h1' | 'h2'
  className?: string
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  as: Heading = 'h2',
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn('max-w-2xl', className)}>
      {eyebrow && (
        <p className="mb-3 font-mono text-xs tracking-widest text-accent uppercase">{eyebrow}</p>
      )}
      <Heading
        className={cn(
          'font-bold text-text',
          Heading === 'h1' ? 'text-4xl md:text-5xl' : 'text-3xl md:text-4xl',
        )}
      >
        {title}
      </Heading>
      {description && <p className="mt-4 text-lg text-muted">{description}</p>}
    </div>
  )
}
