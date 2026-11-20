import { useEffect, useRef } from 'react'

interface TurnstileApi {
  render: (
    el: HTMLElement,
    options: {
      sitekey: string
      callback: (token: string) => void
      'expired-callback': () => void
      'error-callback': () => void
      theme?: 'auto' | 'light' | 'dark'
    },
  ) => string
  reset: (id?: string) => void
  remove: (id?: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
let scriptPromise: Promise<void> | null = null

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve()
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = SCRIPT_SRC
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => {
      scriptPromise = null
      reject(new Error('Turnstile failed to load'))
    }
    document.head.appendChild(s)
  })
  return scriptPromise
}

/**
 * Cloudflare Turnstile spam check. Changing `resetKey` shows a fresh challenge
 * (tokens are single-use, so reset after every submit attempt).
 */
export function Turnstile({
  siteKey,
  onToken,
  onUnavailable,
  resetKey,
}: {
  siteKey: string
  onToken: (token: string | null) => void
  onUnavailable: () => void
  resetKey: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  // Latest callbacks without re-rendering the widget.
  const handlers = useRef({ onToken, onUnavailable })
  useEffect(() => {
    handlers.current = { onToken, onUnavailable }
  })

  useEffect(() => {
    let widgetId: string | undefined
    let cancelled = false
    handlers.current.onToken(null)
    loadScript()
      .then(() => {
        if (cancelled || !ref.current || !window.turnstile) return
        widgetId = window.turnstile.render(ref.current, {
          sitekey: siteKey,
          theme: 'auto',
          callback: (token) => handlers.current.onToken(token),
          'expired-callback': () => handlers.current.onToken(null),
          'error-callback': () => handlers.current.onToken(null),
        })
      })
      .catch(() => handlers.current.onUnavailable())
    return () => {
      cancelled = true
      if (widgetId) window.turnstile?.remove(widgetId)
    }
  }, [siteKey, resetKey])

  return <div ref={ref} className="min-h-[65px]" />
}
