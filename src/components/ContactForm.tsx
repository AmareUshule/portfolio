import { CheckCircle2, Send } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Turnstile } from '@/components/ui/Turnstile'
import { site } from '@/data/site'
import { LIMITS, validateContact, type ContactErrors } from '@/lib/contactValidation'

const SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim()

type Status = 'idle' | 'sending' | 'sent'

const field =
  'mt-2 block w-full rounded-control border border-border bg-surface px-4 py-3 text-text placeholder:text-muted/70 aria-[invalid=true]:border-danger'

export function ContactForm() {
  const uid = useId()
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<ContactErrors>({})
  const [formError, setFormError] = useState('')
  const [token, setToken] = useState<string | null>(null)
  const [challenge, setChallenge] = useState(0)
  const [checkUnavailable, setCheckUnavailable] = useState(false)

  const fallback = (
    <p className="text-muted">
      The contact form is unavailable right now. Please email me at{' '}
      <a
        className="font-medium text-accent underline underline-offset-4"
        href={`mailto:${site.email}`}
      >
        {site.email}
      </a>
      .
    </p>
  )

  // No site key configured (for example a fresh clone): never show a form that cannot work.
  if (!SITE_KEY || checkUnavailable) return fallback

  if (status === 'sent') {
    return (
      <div role="status" className="rounded-card border border-border bg-surface p-8">
        <CheckCircle2 className="size-8 text-success" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-semibold">Message sent</h2>
        <p className="mt-2 text-muted">
          Thank you. I will reply to the email address you gave, usually within a few days.
        </p>
      </div>
    )
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    const form = new FormData(e.currentTarget)
    const payload = Object.fromEntries(form) as Record<string, string>

    const checked = validateContact(payload)
    if (!checked.ok) {
      setErrors(checked.errors)
      setFormError('')
      // Move keyboard and screen-reader focus to the first field that needs fixing.
      const first = (Object.keys(checked.errors) as (keyof ContactErrors)[])[0]
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    if (!token) {
      setErrors({})
      setFormError('Please complete the spam check below.')
      return
    }

    setErrors({})
    setFormError('')
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...checked.value,
          website: payload.website ?? '',
          turnstileToken: token,
        }),
      })
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean
        error?: string
        fields?: ContactErrors
      } | null
      if (res.ok && data?.ok) {
        setStatus('sent')
        return
      }
      setErrors(data?.fields ?? {})
      setFormError(
        data?.error ?? `Something went wrong (error ${res.status}). Please email me directly.`,
      )
    } catch {
      setFormError('Could not reach the server. Check your connection or email me directly.')
    }
    // A Turnstile token works once, so every failed attempt needs a fresh check.
    setChallenge((n) => n + 1)
    setStatus('idle')
  }

  const err = (name: keyof ContactErrors) => errors[name]
  const describe = (name: keyof ContactErrors) => (err(name) ? `${uid}-${name}-error` : undefined)

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6" aria-label="Contact form">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className="text-sm font-medium">
            Name
          </label>
          <input
            id={`${uid}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={LIMITS.name}
            aria-invalid={!!err('name')}
            aria-describedby={describe('name')}
            className={field}
          />
          {err('name') && (
            <p id={`${uid}-name-error`} className="mt-1 text-sm text-danger">
              {err('name')}
            </p>
          )}
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className="text-sm font-medium">
            Email
          </label>
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={LIMITS.email}
            aria-invalid={!!err('email')}
            aria-describedby={describe('email')}
            className={field}
          />
          {err('email') && (
            <p id={`${uid}-email-error`} className="mt-1 text-sm text-danger">
              {err('email')}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor={`${uid}-subject`} className="text-sm font-medium">
          Subject <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id={`${uid}-subject`}
          name="subject"
          type="text"
          maxLength={LIMITS.subject}
          aria-invalid={!!err('subject')}
          aria-describedby={describe('subject')}
          className={field}
        />
        {err('subject') && (
          <p id={`${uid}-subject-error`} className="mt-1 text-sm text-danger">
            {err('subject')}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${uid}-message`} className="text-sm font-medium">
          Message
        </label>
        <textarea
          id={`${uid}-message`}
          name="message"
          rows={6}
          required
          maxLength={LIMITS.message}
          aria-invalid={!!err('message')}
          aria-describedby={describe('message')}
          className={field}
        />
        {err('message') && (
          <p id={`${uid}-message-error`} className="mt-1 text-sm text-danger">
            {err('message')}
          </p>
        )}
      </div>

      {/* Honeypot: hidden from people and screen readers; bots tend to fill every field. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Turnstile
        siteKey={SITE_KEY}
        onToken={setToken}
        onUnavailable={() => setCheckUnavailable(true)}
        resetKey={challenge}
      />

      <div aria-live="polite">
        {formError && <p className="text-sm font-medium text-danger">{formError}</p>}
      </div>

      <Button type="submit" disabled={status === 'sending'}>
        <Send className="size-4" aria-hidden="true" />
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  )
}
