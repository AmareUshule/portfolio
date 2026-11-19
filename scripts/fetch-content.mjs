// Build step: downloads published content from Supabase and writes src/content/snapshot.generated.json.
//
//   * No Supabase variables set  -> deletes any old snapshot; the site builds from src/data/*.ts.
//   * Variables set, fetch works -> writes the snapshot.
//   * Variables set, fetch fails -> exits 1 so Cloudflare keeps the previous deployment live.
//                                   Set CONTENT_FALLBACK_ON_ERROR=1 to build from local data instead.
//
// Only the public anon key is used. A service-role key is refused.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'
import { buildSnapshot } from './lib/content.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = process.env.CONTENT_OUT ?? path.join(root, 'src/content/snapshot.generated.json')

const env = {
  ...loadEnv(process.env.NODE_ENV === 'production' ? 'production' : 'development', root, ''),
  ...process.env,
}
const url = env.VITE_SUPABASE_URL?.trim().replace(/\/$/, '')
const key = env.VITE_SUPABASE_ANON_KEY?.trim()

const TABLES = {
  profile: '',
  projects: 'sort_order.asc',
  posts: 'published_at.desc',
  experience: 'sort_order.asc',
  education: 'sort_order.asc',
  skill_categories: 'sort_order.asc',
  skills: 'sort_order.asc',
  research_interests: 'sort_order.asc',
}

/** Refuses secret keys: the legacy JWT with role service_role, or the new sb_secret_ format. */
export function assertPublicKey(k) {
  if (k.startsWith('sb_secret_'))
    throw new Error('VITE_SUPABASE_ANON_KEY holds a SECRET key. Use the anon/publishable key.')
  const payload = k.split('.')[1]
  if (!payload) return
  try {
    const role = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')).role
    if (role === 'service_role')
      throw new Error('VITE_SUPABASE_ANON_KEY holds the SERVICE ROLE key. Use the anon key.')
  } catch (e) {
    if (e instanceof SyntaxError) return
    throw e
  }
}

async function getTable(table, order, attempt = 1) {
  const query = `select=*${order ? `&order=${order}` : ''}`
  try {
    const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15_000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status} ${(await res.text()).slice(0, 200)}`)
    return await res.json()
  } catch (e) {
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 500 * attempt))
      return getTable(table, order, attempt + 1)
    }
    throw new Error(`Fetching "${table}" failed: ${e.message}`)
  }
}

async function main() {
  if (!url || !key) {
    rmSync(out, { force: true })
    console.log('[content] Supabase not configured: using local content from src/data.')
    return
  }
  try {
    assertPublicKey(key)
    const entries = await Promise.all(
      Object.entries(TABLES).map(async ([t, order]) => [t, await getTable(t, order)]),
    )
    const snapshot = buildSnapshot(Object.fromEntries(entries), { supabaseUrl: url })
    mkdirSync(path.dirname(out), { recursive: true })
    writeFileSync(out, JSON.stringify(snapshot, null, 2) + '\n')
    console.log(
      `[content] Supabase snapshot written: ${snapshot.projects.length} projects, ${snapshot.posts.length} posts, ` +
        `${snapshot.skillCategories.length} skill categories.`,
    )
  } catch (e) {
    if (env.CONTENT_FALLBACK_ON_ERROR === '1') {
      rmSync(out, { force: true })
      console.warn(
        `[content] ${e.message}\n[content] Falling back to local content (CONTENT_FALLBACK_ON_ERROR=1).`,
      )
      return
    }
    console.error(
      `[content] ${e.message}\n[content] Build stopped so the live site is not replaced by stale or empty content.`,
    )
    process.exit(1)
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
