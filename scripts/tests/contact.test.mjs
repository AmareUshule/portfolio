// Tests for the contact form backend (functions/_lib/contact.ts) and the shared validation rules.
// Needs Node 22.18+ (runs the TypeScript files directly). Run with: npm run test:contact
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { buildEmail, handleContact } from '../../functions/_lib/contact.ts'
import { validateContact } from '../../src/lib/contactValidation.ts'

const ORIGIN = 'https://amareushule.pages.dev'
const env = {
  TURNSTILE_SECRET_KEY: 'secret',
  RESEND_API_KEY: 're_test',
  CONTACT_TO_EMAIL: 'me@example.com',
}
const good = {
  name: 'Abebe Kebede',
  email: 'abebe@example.com',
  subject: 'Hello',
  message: 'I would like to talk about a project.',
  turnstileToken: 'tok',
}

const post = (body, { origin = ORIGIN, type = 'application/json', raw } = {}) =>
  new Request(`${ORIGIN}/api/contact`, {
    method: 'POST',
    headers: { ...(origin ? { origin } : {}), 'content-type': type, 'cf-connecting-ip': '1.2.3.4' },
    body: raw ?? JSON.stringify(body),
  })

/** Fake network: records calls; each service can be told to fail. */
function network({ human = true, resend = 200, turnstileDown = false } = {}) {
  const calls = []
  const fn = async (url, init) => {
    calls.push({ url: String(url), init })
    if (String(url).includes('turnstile')) {
      if (turnstileDown) throw new Error('offline')
      return Response.json({ success: human })
    }
    return new Response(resend === 200 ? '{"id":"1"}' : 'nope', { status: resend })
  }
  return { fn, calls, resendCalls: () => calls.filter((c) => c.url.includes('resend')) }
}
const json = async (res) => res.json()

describe('validation', () => {
  test('accepts a good message and trims it', () => {
    const r = validateContact({ ...good, name: '  Abebe  ' })
    assert.equal(r.ok, true)
    assert.equal(r.value.name, 'Abebe')
  })
  test('rejects each bad field', () => {
    const r = validateContact({
      name: '',
      email: 'nope',
      subject: 'x'.repeat(151),
      message: 'short',
    })
    assert.deepEqual(Object.keys(r.errors).sort(), ['email', 'message', 'name', 'subject'])
  })
  test('line breaks in single-line fields are rejected', () => {
    assert.ok(validateContact({ ...good, subject: 'a\r\nBcc: evil@x.com' }).errors.subject)
    assert.ok(validateContact({ ...good, name: 'a\nb' }).errors.name)
    assert.ok(validateContact({ ...good, email: 'a@b.com\nBcc: x@y.com' }).errors.email)
  })
  test('non-string values and non-objects are handled', () => {
    assert.equal(validateContact(null).ok, false)
    assert.equal(validateContact({ ...good, message: 123 }).ok, false)
  })
  test('message length is capped', () => {
    assert.ok(validateContact({ ...good, message: 'x'.repeat(5001) }).errors.message)
  })
})

describe('handler', () => {
  test('sends a valid message and replies ok', async () => {
    const net = network()
    const res = await handleContact(post(good), env, net.fn)
    assert.equal(res.status, 200)
    assert.deepEqual(await json(res), { ok: true })
    const sent = JSON.parse(net.resendCalls()[0].init.body)
    assert.deepEqual(sent.to, ['me@example.com'])
    assert.equal(sent.reply_to, 'abebe@example.com')
    assert.match(sent.subject, /^\[Portfolio\] Hello \(from Abebe Kebede\)$/)
    assert.match(sent.text, /I would like to talk/)
    assert.equal(net.resendCalls()[0].init.headers.authorization, 'Bearer re_test')
    const verify = net.calls[0].init.body
    assert.equal(verify.get('response'), 'tok')
    assert.equal(verify.get('remoteip'), '1.2.3.4')
  })

  test('rejects a different or missing Origin (cross-site posts)', async () => {
    for (const origin of ['https://evil.example', null]) {
      const net = network()
      const res = await handleContact(post(good, { origin }), env, net.fn)
      assert.equal(res.status, 403)
      assert.equal(net.calls.length, 0)
    }
  })

  test('rejects wrong content type, bad JSON, arrays and oversized bodies', async () => {
    const net = network()
    assert.equal((await handleContact(post(good, { type: 'text/plain' }), env, net.fn)).status, 415)
    assert.equal((await handleContact(post(null, { raw: '{oops' }), env, net.fn)).status, 400)
    assert.equal((await handleContact(post(null, { raw: '[1,2]' }), env, net.fn)).status, 400)
    assert.equal(
      (await handleContact(post(null, { raw: ' '.repeat(20_001) }), env, net.fn)).status,
      413,
    )
    assert.equal(net.calls.length, 0)
  })

  test('invalid fields return 422 with per-field messages and send nothing', async () => {
    const net = network()
    const res = await handleContact(post({ ...good, email: 'bad' }), env, net.fn)
    assert.equal(res.status, 422)
    assert.ok((await json(res)).fields.email)
    assert.equal(net.calls.length, 0)
  })

  test('honeypot: pretends success, sends nothing, skips Turnstile', async () => {
    const net = network()
    const res = await handleContact(post({ ...good, website: 'http://spam.example' }), env, net.fn)
    assert.equal(res.status, 200)
    assert.deepEqual(await json(res), { ok: true })
    assert.equal(net.calls.length, 0)
  })

  test('missing or failed Turnstile token blocks sending', async () => {
    let net = network()
    assert.equal(
      (await handleContact(post({ ...good, turnstileToken: '' }), env, net.fn)).status,
      400,
    )
    assert.equal(net.calls.length, 0)
    net = network({ human: false })
    assert.equal((await handleContact(post(good), env, net.fn)).status, 400)
    assert.equal(net.resendCalls().length, 0)
  })

  test('Turnstile outage and Resend errors give a generic 502 without leaking details', async () => {
    let res = await handleContact(post(good), env, network({ turnstileDown: true }).fn)
    assert.equal(res.status, 502)
    res = await handleContact(post(good), env, network({ resend: 500 }).fn)
    assert.equal(res.status, 502)
    const text = JSON.stringify(await json(res))
    assert.ok(!text.includes('re_test') && !text.includes('nope'))
  })

  test('missing server configuration is a clear 500', async () => {
    const res = await handleContact(post(good), { ...env, RESEND_API_KEY: '' }, network().fn)
    assert.equal(res.status, 500)
  })
})

describe('email building', () => {
  test('subject cannot carry header injection even if validation were bypassed', () => {
    const mail = buildEmail({ ...good, subject: 'Hi\r\nBcc: evil@x.com', name: 'A\nB' }, env)
    assert.ok(!/[\r\n]/.test(mail.subject))
  })
  test('uses a custom sender when configured', () => {
    assert.equal(
      buildEmail(good, { ...env, CONTACT_FROM_EMAIL: 'Me <hi@mydomain.com>' }).from,
      'Me <hi@mydomain.com>',
    )
  })
})
