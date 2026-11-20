/**
 * Contact form rules. Shared by the browser form and the Cloudflare Function so both
 * enforce exactly the same limits. Pure TypeScript: no DOM, no Node APIs.
 */
export const LIMITS = {
  name: 100,
  email: 254,
  subject: 150,
  messageMin: 10,
  message: 5000,
} as const

export interface ContactInput {
  name: string
  email: string
  subject: string
  message: string
}

export type ContactErrors = Partial<Record<keyof ContactInput, string>>

export type ValidationResult =
  { ok: true; value: ContactInput } | { ok: false; errors: ContactErrors }

// Deliberately simple: one @, no spaces, a dot in the domain. The real test is whether mail arrives.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Line breaks or other control characters in single-line fields could be used to forge email headers.
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]/

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

export function validateContact(input: unknown): ValidationResult {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const value: ContactInput = {
    name: text(raw.name),
    email: text(raw.email),
    subject: text(raw.subject),
    // Normalise line endings; keep the message's own formatting.
    message: typeof raw.message === 'string' ? raw.message.replace(/\r\n?/g, '\n').trim() : '',
  }
  const errors: ContactErrors = {}

  if (!value.name) errors.name = 'Please enter your name.'
  else if (value.name.length > LIMITS.name)
    errors.name = `Keep your name under ${LIMITS.name} characters.`
  else if (CONTROL.test(value.name)) errors.name = 'Your name contains invalid characters.'

  if (!value.email) errors.email = 'Please enter your email address.'
  else if (
    value.email.length > LIMITS.email ||
    !EMAIL.test(value.email) ||
    CONTROL.test(value.email)
  )
    errors.email = 'Please enter a valid email address.'

  if (value.subject.length > LIMITS.subject)
    errors.subject = `Keep the subject under ${LIMITS.subject} characters.`
  else if (CONTROL.test(value.subject)) errors.subject = 'The subject contains invalid characters.'

  if (value.message.length < LIMITS.messageMin)
    errors.message = `Please write at least ${LIMITS.messageMin} characters.`
  else if (value.message.length > LIMITS.message)
    errors.message = `Keep your message under ${LIMITS.message} characters.`

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value }
}
