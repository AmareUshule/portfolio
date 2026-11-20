import { handleContact, type Env } from '../_lib/contact.ts'

// POST /api/contact. The logic lives in ../_lib/contact.ts so it can be tested without Cloudflare.
export const onRequestPost: PagesFunction<Env> = ({ request, env }) => handleContact(request, env)

// Anything other than POST is refused.
export const onRequest: PagesFunction<Env> = () =>
  new Response(JSON.stringify({ ok: false, error: 'Method not allowed.' }), {
    status: 405,
    headers: { allow: 'POST', 'content-type': 'application/json' },
  })
