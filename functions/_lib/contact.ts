import {
  validateContact,
  type ContactErrors,
  type ContactInput,
} from '../../src/lib/contactValidation.ts'

export interface Env {
  /** Cloudflare Turnstile secret key (encrypted variable). */
  TURNSTILE_SECRET_KEY: string
  /** Resend API key (encrypted variable). */
  RESEND_API_KEY: string
  /** Where messages are delivered. */
  CONTACT_TO_EMAIL: string
  /** Optional sender. Defaults to Resend's shared test sender, which can only deliver to your own Resend account email. */
  CONTACT_FROM_EMAIL?: string
}

export type ContactResponse = { ok: true } | { ok: false; error: string; fields?: ContactErrors }

const MAX_BODY_BYTES = 20_000
const DEFAULT_FROM = 'Portfolio Contact <onboarding@resend.dev>'

const reply = (status: number, body: ContactResponse, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
  })

/** Strips line breaks so a visitor can never inject extra email headers through the subject. */
export const singleLine = (s: string) => s.replace(/[\r\n\u2028\u2029]+/g, ' ').trim()

export function buildEmail(input: ContactInput, env: Env) {
  const label = singleLine(input.subject) || 'New message'
  return {
    from: env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
    to: [env.CONTACT_TO_EMAIL],
    reply_to: input.email,
    subject: singleLine(`[Portfolio] ${label} (from ${input.name})`).slice(0, 200),
    // Plain text only: nothing the visitor writes is ever interpreted as HTML.
    text: `Name: ${input.name}\nEmail: ${input.email}\n\n${input.message}\n`,
  }
}

/**
 * Handles POST /api/contact. `fetchImpl` is injectable so tests never touch the network.
 *
 * Order of defences: same-origin check, size limit, validation, honeypot, Turnstile, then send.
 */
export async function handleContact(
  request: Request,
  env: Env,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  if (!env.TURNSTILE_SECRET_KEY || !env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL) {
    console.error(
      '[contact] Missing server configuration (TURNSTILE_SECRET_KEY, RESEND_API_KEY or CONTACT_TO_EMAIL).',
    )
    return reply(500, {
      ok: false,
      error: 'The contact form is not available right now. Please email me directly.',
    })
  }

  // Browsers always send Origin on cross-site POSTs; require it to match this site.
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return reply(403, { ok: false, error: 'Request not allowed.' })
  }
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) {
    return reply(415, { ok: false, error: 'Unsupported request.' })
  }

  const body = await request.text()
  if (body.length > MAX_BODY_BYTES) return reply(413, { ok: false, error: 'Message is too large.' })

  let data: Record<string, unknown>
  try {
    data = JSON.parse(body)
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('not an object')
  } catch {
    return reply(400, { ok: false, error: 'Invalid request.' })
  }

  const result = validateContact(data)
  if (!result.ok) {
    return reply(422, {
      ok: false,
      error: 'Please check the highlighted fields.',
      fields: result.errors,
    })
  }

  // Honeypot: real visitors never see this field. Pretend success so bots learn nothing.
  if (typeof data.website === 'string' && data.website.trim() !== '')
    return reply(200, { ok: true })

  const token = typeof data.turnstileToken === 'string' ? data.turnstileToken : ''
  if (!token) return reply(400, { ok: false, error: 'Please complete the spam check.' })

  const verify = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token })
  const ip = request.headers.get('cf-connecting-ip')
  if (ip) verify.set('remoteip', ip)

  let human = false
  try {
    const res = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: verify,
    })
    human = res.ok && ((await res.json()) as { success?: boolean }).success === true
  } catch (e) {
    console.error('[contact] Turnstile verification request failed:', (e as Error).message)
    return reply(502, { ok: false, error: 'Could not verify the spam check. Please try again.' })
  }
  if (!human) return reply(400, { ok: false, error: 'Spam check failed. Please try again.' })

  try {
    const res = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify(buildEmail(result.value, env)),
    })
    if (!res.ok) {
      console.error(
        '[contact] Resend rejected the message:',
        res.status,
        (await res.text()).slice(0, 300),
      )
      return reply(502, {
        ok: false,
        error: 'Your message could not be sent. Please email me directly.',
      })
    }
  } catch (e) {
    console.error('[contact] Resend request failed:', (e as Error).message)
    return reply(502, {
      ok: false,
      error: 'Your message could not be sent. Please email me directly.',
    })
  }

  return reply(200, { ok: true })
}
