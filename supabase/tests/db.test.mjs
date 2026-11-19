// Database tests: applies the migration + seed to an embedded PostgreSQL (PGlite) with Supabase-style
// roles, then verifies row-level security, write lockdown, constraints and triggers.
// Run with: npm run test:db
import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'

const root = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const db = new PGlite()
let pass = 0,
  fail = 0
const log = (ok, name, extra = '') => {
  if (ok) pass++
  else fail++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  -> ' + extra : ''}`)
}

// ---- Minimal Supabase environment stubs ----
await db.exec(`
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated, service_role;
  grant usage on schema public to anon, authenticated, service_role;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean,
    file_size_limit bigint, allowed_mime_types text[]);
`)

// ---- Apply migration + seed (twice for migration idempotency of the bucket insert is not required) ----
try {
  await db.exec(readFileSync(`${root}/migrations/0001_init.sql`, 'utf8'))
  log(true, 'migration applies cleanly')
} catch (e) {
  log(false, 'migration applies cleanly', e.message)
  process.exit(1)
}
try {
  await db.exec(readFileSync(`${root}/seed.sql`, 'utf8'))
  log(true, 'seed applies cleanly')
} catch (e) {
  log(false, 'seed applies cleanly', e.message)
  process.exit(1)
}

const ADMIN = '11111111-1111-1111-1111-111111111111'
const OTHER = '22222222-2222-2222-2222-222222222222'
await db.exec(`insert into auth.users values ('${ADMIN}','admin@x.com'),('${OTHER}','other@x.com');
               insert into public.admin_users (user_id) values ('${ADMIN}');`)

// Extra rows: draft project, draft post, scheduled (future) post, published post, hidden experience
await db.exec(`
  insert into public.projects (slug, title, category, published) values ('secret-draft','Secret Draft','Web', false);
  insert into public.posts (slug, title, category, status, body_md, published_at) values
    ('live-post','Live','Blog','published','hello', now() - interval '1 day'),
    ('future-post','Future','Blog','published','hello', now() + interval '30 days');
  insert into public.posts (slug, title, category) values ('draft-post','Draft','Blog');
  insert into public.experience (organization, title, visible) values ('Hidden Org','Hidden role', false);
`)

async function as(role, sub, sql) {
  await db.exec(
    `reset role; select set_config('request.jwt.claim.sub', '${sub ?? ''}', false); set role ${role};`,
  )
  try {
    return { rows: (await db.query(sql)).rows }
  } catch (e) {
    return { error: e.message }
  } finally {
    await db.exec('reset role;')
  }
}
const denied = (r) => r.error && /permission denied|row-level security/i.test(r.error)

// ---- Seed sanity ----
{
  const c = async (t) => (await db.query(`select count(*)::int n from public.${t}`)).rows[0].n
  const counts = {
    profile: await c('profile'),
    projects: await c('projects'),
    experience: await c('experience'),
    education: await c('education'),
    skill_categories: await c('skill_categories'),
    skills: await c('skills'),
    research_interests: await c('research_interests'),
  }
  log(
    counts.profile === 1 &&
      counts.skill_categories === 9 &&
      counts.skills === 39 &&
      counts.research_interests === 7 &&
      counts.education === 2,
    'seed row counts match current site',
    JSON.stringify(counts),
  )
}

// ---- Public (anon) can read only published/visible ----
{
  let r = await as('anon', null, `select slug from public.projects`)
  log(
    !r.error && r.rows.length === 6 && !r.rows.some((x) => x.slug === 'secret-draft'),
    'anon sees 6 published projects, not the draft',
    r.error ?? r.rows.length,
  )
  r = await as('anon', null, `select slug from public.posts order by slug`)
  log(
    !r.error && r.rows.length === 1 && r.rows[0].slug === 'live-post',
    'anon sees only live published post (no draft, no scheduled)',
    r.error ?? JSON.stringify(r.rows),
  )
  r = await as('anon', null, `select organization from public.experience`)
  log(
    !r.error && r.rows.length === 3 && !r.rows.some((x) => x.organization === 'Hidden Org'),
    'anon cannot see hidden experience',
    r.error ?? r.rows.length,
  )
  r = await as('anon', null, `select count(*)::int n from public.profile`)
  log(!r.error && r.rows[0].n === 1, 'anon can read profile')
}

// ---- Anon/authenticated cannot write anything ----
for (const t of ['projects', 'posts', 'profile', 'experience', 'skills']) {
  for (const role of ['anon', 'authenticated']) {
    const sub = role === 'authenticated' ? ADMIN : null // even the admin's own session cannot write
    const ins =
      t === 'projects'
        ? `insert into public.projects (slug,title,category) values ('hack','x','y')`
        : t === 'posts'
          ? `insert into public.posts (slug,title,category) values ('hack','x','y')`
          : t === 'profile'
            ? `update public.profile set full_name='hacked'`
            : t === 'experience'
              ? `delete from public.experience`
              : `update public.skills set name='x'`
    const r = await as(role, sub, ins)
    log(
      denied(r),
      `${role}${role === 'authenticated' ? ' (admin)' : ''} cannot write to ${t}`,
      r.error ? r.error.slice(0, 60) : 'WRITE SUCCEEDED',
    )
  }
}

// ---- Locked-down tables ----
{
  let r = await as('anon', null, `select * from public.admin_users`)
  log(denied(r), 'anon cannot read admin_users')
  r = await as('authenticated', ADMIN, `select * from public.admin_users`)
  log(denied(r), 'even admin session cannot read admin_users')
  r = await as('anon', null, `select * from public.audit_log`)
  log(denied(r), 'anon cannot read audit_log')
  r = await as('anon', null, `select public.is_admin() as a`)
  log(!r.error && r.rows[0].a === false, 'is_admin() is false for anon')
}

// ---- Admin reads drafts; other logged-in users do not ----
{
  let r = await as('authenticated', ADMIN, `select slug from public.projects`)
  log(
    !r.error && r.rows.length === 7,
    'admin sees all 7 projects incl. draft',
    r.error ?? r.rows.length,
  )
  r = await as('authenticated', ADMIN, `select slug from public.posts`)
  log(
    !r.error && r.rows.length === 3,
    'admin sees all 3 posts incl. draft + scheduled',
    r.error ?? r.rows.length,
  )
  r = await as('authenticated', ADMIN, `select organization from public.experience`)
  log(!r.error && r.rows.length === 4, 'admin sees hidden experience')
  r = await as('authenticated', ADMIN, `select count(*)::int n from public.audit_log`)
  log(!r.error, 'admin can read audit_log')
  r = await as('authenticated', OTHER, `select slug from public.projects`)
  log(
    !r.error && r.rows.length === 6,
    'non-admin logged-in user sees published only',
    r.error ?? r.rows.length,
  )
  r = await as('authenticated', OTHER, `select count(*)::int n from public.audit_log`)
  log((!r.error && r.rows[0].n === 0) || denied(r), 'non-admin cannot read audit_log')
}

// ---- Service role can write (this is the path Cloudflare Functions use) ----
{
  let r = await as(
    'service_role',
    null,
    `insert into public.projects (slug,title,category) values ('from-function','From function','Web') returning published, published_at`,
  )
  log(
    !r.error && r.rows[0].published === false,
    'service_role can insert (default unpublished)',
    r.error,
  )
  r = await as(
    'service_role',
    null,
    `insert into public.audit_log (action, entity) values ('create','project') returning id`,
  )
  log(!r.error, 'service_role can write audit_log', r.error)
}

// ---- Constraints and triggers ----
async function su(sql) {
  try {
    await db.exec(sql)
    return null
  } catch (e) {
    return e.message
  }
}
{
  const bad = {
    'slug with uppercase/space': `insert into public.projects (slug,title,category) values ('Bad Slug','t','c')`,
    'slug too short': `insert into public.projects (slug,title,category) values ('a','t','c')`,
    'javascript: URL rejected': `insert into public.projects (slug,title,category,live_url) values ('xss-1','t','c','javascript:alert(1)')`,
    'path traversal rejected': `insert into public.projects (slug,title,category,cover_image_path) values ('trav-1','t','c','../etc/passwd')`,
    'uppercase storage path': `insert into public.projects (slug,title,category,cover_image_path) values ('trav-2','t','c','Projects/A.png')`,
    'unknown project status': `insert into public.projects (slug,title,category,status) values ('st-1','t','c','launched')`,
    'title too long': `insert into public.projects (slug,title,category) values ('long-1','${'x'.repeat(141)}','c')`,
    'published post w/o body': `insert into public.posts (slug,title,category,status,body_md) values ('nobody','t','c','published','')`,
    'invalid email on profile': `update public.profile set email='not-an-email'`,
    'second profile row': `insert into public.profile (id, full_name, job_title) values (false,'a','b')`,
    'bad skill tier': `update public.skills set tier='guru' where name='Java'`,
    'end before start date': `insert into public.experience (organization,title,start_date,end_date) values ('o','t','2024-01-01','2023-01-01')`,
    'current job with end date': `insert into public.experience (organization,title,is_current,end_date) values ('o','t',true,'2024-01-01')`,
    'duplicate slug': `insert into public.projects (slug,title,category) values ('personal-portfolio-website','dup','c')`,
    'bad DOI': `insert into public.publications (type,title,doi) values ('Published paper','t','not-a-doi')`,
    'about_sections not an array': `update public.profile set about_sections='{"a":1}'::jsonb`,
  }
  for (const [name, sql] of Object.entries(bad)) {
    const e = await su(sql)
    log(!!e, `rejects: ${name}`, e ? '' : 'ACCEPTED')
  }

  const good = await su(
    `insert into public.publications (type,title,doi,year) values ('Published paper','Real paper','10.1234/abc.def', 2026)`,
  )
  log(!good, 'accepts valid DOI', good ?? '')

  let q = (
    await db.query(
      `insert into public.posts (slug,title,category,status,body_md) values ('auto-date','t','c','published','body') returning published_at`,
    )
  ).rows[0]
  log(q.published_at !== null, 'publishing a post auto-stamps published_at')
  q = (
    await db.query(
      `insert into public.projects (slug,title,category,published) values ('auto-date-p','t','c',true) returning published_at`,
    )
  ).rows[0]
  log(q.published_at !== null, 'publishing a project auto-stamps published_at')

  const before = (await db.query(`select updated_at from public.profile`)).rows[0].updated_at
  await new Promise((r) => setTimeout(r, 15))
  await db.exec(`update public.profile set headline = headline || ' '`)
  const after = (await db.query(`select updated_at from public.profile`)).rows[0].updated_at
  log(after > before, 'updated_at trigger advances on update')

  // Unpublishing hides it from public immediately
  await db.exec(
    `update public.projects set published=false where slug='personal-portfolio-website'`,
  )
  const r = await as(
    'anon',
    null,
    `select slug from public.projects where slug='personal-portfolio-website'`,
  )
  log(!r.error && r.rows.length === 0, 'unpublishing removes project from public view')
  await db.exec(`update public.projects set published=true where slug='personal-portfolio-website'`)

  const b = (
    await db.query(
      `select public, file_size_limit, allowed_mime_types from storage.buckets where id='media'`,
    )
  ).rows[0]
  log(
    b &&
      b.public &&
      Number(b.file_size_limit) === 10485760 &&
      b.allowed_mime_types.includes('application/pdf') &&
      !b.allowed_mime_types.includes('image/svg+xml'),
    'media bucket: public, 10MB cap, no SVG/HTML allowed',
    JSON.stringify(b),
  )
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
