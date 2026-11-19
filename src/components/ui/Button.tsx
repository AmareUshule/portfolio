import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'ghost'

interface BaseProps {
  variant?: Variant
  className?: string
  children: ReactNode
}

interface RouterLinkProps extends BaseProps {
  /** Internal route */
  to: string
}

interface AnchorProps extends BaseProps {
  /** External URL, mailto: link or file */
  href: string
  external?: boolean
  download?: boolean
}

interface NativeButtonProps extends BaseProps {
  onClick?: () => void
  type?: 'button' | 'submit'
  disabled?: boolean
  'aria-label'?: string
}

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-5 py-2.5 text-sm font-medium transition duration-150 ease-out-soft disabled:pointer-events-none disabled:opacity-50'

const variants: Record<Variant, string> = {
  primary: 'bg-gradient-accent text-white shadow-sm hover:brightness-110',
  secondary: 'border border-border bg-surface text-text hover:border-accent hover:text-accent',
  ghost: 'text-muted hover:text-text',
}

export function Button(props: RouterLinkProps | AnchorProps | NativeButtonProps) {
  const { variant = 'primary', className, children } = props
  const classes = cn(base, variants[variant], className)

  if ('to' in props) {
    return (
      <Link to={props.to} className={classes}>
        {children}
      </Link>
    )
  }

  if ('href' in props) {
    return (
      <a
        href={props.href}
        className={classes}
        download={props.download}
        {...(props.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    )
  }

  return (
    <button
      type={props.type ?? 'button'}
      onClick={props.onClick}
      disabled={props.disabled}
      aria-label={props['aria-label']}
      className={classes}
    >
      {children}
    </button>
  )
}
