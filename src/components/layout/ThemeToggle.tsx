import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme, type Theme } from '@/hooks/useTheme'

const order: Theme[] = ['system', 'light', 'dark']

const icons = { system: Monitor, light: Sun, dark: Moon } as const

/** Cycles system, light, dark. The label always announces the current theme and the next one. */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const next = order[(order.indexOf(theme) + 1) % order.length]
  const Icon = icons[theme]

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Theme: ${theme}. Switch to ${next}.`}
      title={`Theme: ${theme}`}
      className="inline-flex size-11 items-center justify-center rounded-control border border-border text-muted transition duration-150 ease-out-soft hover:border-accent hover:text-accent"
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  )
}
