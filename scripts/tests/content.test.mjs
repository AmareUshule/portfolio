// Content pipeline tests. Uses the REAL migration and seed in an embedded PostgreSQL (PGlite), serves it
// through a tiny PostgREST look-alike that queries as the `anon` role (so row-level security applies),
// then runs scripts/fetch-content.mjs against it. Run with: npm run test:content
import { PGlite } from '@electric-sql/pglite'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, before, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { buildSnapshot, readingMinutes, renderMarkdown } from '../lib/content.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const jwt = (role) => `h.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.s`

describe('markdown', () => {
  test('raw HTML and script URLs are neutralised', () => {
    const html = renderMarkdown(
      '<script>alert(1)</script>\n\n[x](javascript:alert(1))\n\n<img src=x onerror=alert(1)>',
    )
    assert.ok(!/<script/i.test(html))
    assert.ok(!/<img/i.test(html))
    assert.ok(!/href="javascript:/i.test(html))
  })
  test('headings get ids, external links get rel, images lazy-load', () => {
    const html = renderMarkdown(
      '## Hello World\n## Hello World\n\n[a](https://example.com)\n\n![alt](https://example.com/a.png)',
    )
    assert.match(html, /<h2 id="hello-world">/)
    assert.match(html, /<h2 id="hello-world-2">/)
    assert.match(html, /rel="noopener noreferrer"/)
    assert.match(html, /loading="lazy"/)
  })
  test('reading time is at least one minute', () => {
    assert.equal(readingMinutes('word'), 1)
    assert.equal(readingMinutes('w '.repeat(450)), 3)
  })
})

describe('buildSnapshot (unit)', () => {
  const base = { supabaseUrl: 'https://x.supabase.co', now: new Date('2026-01-01T00:00:00Z') }
  const profile = [
    {
      full_name: 'A B',
      job_title: 'T',
      positioning: '',
      headline: '',
      intro: '',
      about_sections: [],
      location: '',
      selected_technologies: [],
    },
  ]

  test('drafts, scheduled posts and hidden rows are dropped even if the API returned them', () => {
    const s = buildSnapshot(
      {
        profile,
        projects: [{ slug: 'a', published: false, features: [], technologies: [], sort_order: 1 }],
        posts: [
          { slug: 'd', status: 'draft', published_at: null, body_md: 'x', tags: [] },
          {
            slug: 'f',
            status: 'published',
            published_at: '2027-01-01T00:00:00Z',
            body_md: 'x',
            tags: [],
          },
        ],
        experience: [{ id: '1', visible: false, sort_order: 1 }],
      },
      base,
    )
    assert.equal(s.projects.length, 0)
    assert.equal(s.posts.length, 0)
    assert.equal(s.experience.length, 0)
  })

  test('periods are formatted', () => {
    const s = buildSnapshot(
      {
        profile,
        experience: [
          {
            id: '1',
            visible: true,
            sort_order: 1,
            start_date: '2022-03-01',
            end_date: null,
            is_current: true,
            responsibilities: [],
            technologies: [],
            achievements: [],
          },
          {
            id: '2',
            visible: true,
            sort_order: 2,
            start_date: '2019-01-01',
            end_date: '2021-12-01',
            is_current: false,
            responsibilities: [],
            technologies: [],
            achievements: [],
          },
          {
            id: '3',
            visible: true,
            sort_order: 3,
            start_date: null,
            end_date: null,
            is_current: false,
            responsibilities: [],
            technologies: [],
            achievements: [],
          },
        ],
        education: [
          {
            id: 'e',
            visible: true,
            sort_order: 1,
            degree: 'D',
            field: '',
            institution: null,
            start_year: 2024,
            end_year: null,
            status: 'In progress',
          },
        ],
      },
      base,
    )
    assert.deepEqual(
      s.experience.map((e) => e.period),
      ['Mar 2022 – Present', 'Jan 2019 – Dec 2021', null],
    )
    assert.equal(s.degrees[0].period, '2024 – Present')
  })

  test('missing profile is a hard error', () => {
    assert.throws(() => buildSnapshot({ profile: [] }, base), /profile/)
  })
})

describe('fetch-content end to end (real schema + seed)', () => {
  let db, server, url, tmp
  // Must be async: a blocking spawn would freeze the in-process mock API this script talks to.
  const run = (env) =>
    new Promise((resolve) =>
      execFile(
        process.execPath,
        ['scripts/fetch-content.mjs'],
        {
          cwd: root,
          env: { PATH: process.env.PATH, CONTENT_OUT: path.join(tmp, 'snap.json'), ...env },
        },
        (error, stdout, stderr) => resolve({ status: error ? error.code : 0, stdout, stderr }),
      ),
    )

  before(async () => {
    tmp = mkdtempSync(path.join(tmpdir(), 'content-'))
    db = new PGlite()
    await db.exec(`
      create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
      create schema auth; create table auth.users (id uuid primary key, email text);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to anon, authenticated, service_role;
      grant usage on schema public to anon, authenticated, service_role;
      create schema storage;
      create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    `)
    await db.exec(readFileSync(path.join(root, 'supabase/migrations/0001_init.sql'), 'utf8'))
    await db.exec(readFileSync(path.join(root, 'supabase/seed.sql'), 'utf8'))
    await db.exec(`
      update public.projects set description_md = E'## Overview\\n\\nBuilt with **React**.', problem = 'Slow sites.',
        cover_image_path = 'projects/portfolio/cover.webp', cover_alt = 'Screenshot', seo_title = 'Portfolio build'
        where slug = 'personal-portfolio-website';
      update public.projects set published = false where slug = 'ai-cybersecurity-projects';
      insert into public.posts (slug, title, excerpt, category, tags, status, body_md, published_at) values
        ('hello-world', 'Hello World', 'First post', 'Engineering', '{db,security}', 'published',
         E'## Intro\\n\\n<script>alert(1)</script>\\n\\nText with [a link](https://example.com).', now() - interval '1 day'),
        ('future-post', 'Future', '', 'Engineering', '{}', 'published', 'x', now() + interval '30 days');
      insert into public.posts (slug, title, category) values ('draft-post', 'Draft', 'Engineering');
      update public.skills set visible = false where name = 'WordPress';
      update public.experience set start_date = '2022-03-01', is_current = true where organization = 'Ethiopian Electric Power';
    `)

    server = createServer(async (req, res) => {
      const m = req.url.match(/^\/rest\/v1\/([a-z_]+)\?/)
      if (!m || !req.headers.apikey) {
        res.writeHead(m ? 401 : 404).end('{}')
        return
      }
      try {
        await db.exec('reset role; set role anon;')
        const r = await db.query(
          `select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb) as j from public.${m[1]} t`,
        )
        res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(r.rows[0].j))
      } catch (e) {
        res.writeHead(500).end(e.message)
      } finally {
        await db.exec('reset role;')
      }
    })
    await new Promise((r) => server.listen(0, '127.0.0.1', r))
    url = `http://127.0.0.1:${server.address().port}`
  })

  after(async () => {
    server.close()
    await db.close()
    rmSync(tmp, { recursive: true, force: true })
  })

  test('writes a snapshot containing only public content', async () => {
    const r = await run({ VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: jwt('anon') })
    assert.equal(r.status, 0, r.stderr + r.stdout)
    const s = JSON.parse(readFileSync(path.join(tmp, 'snap.json'), 'utf8'))

    assert.equal(s.profile.name, 'Amare Ushule Anja')
    assert.equal(s.profile.about.length, 5)
    assert.deepEqual(s.projects.map((p) => p.slug).sort(), [
      'academic-research-projects',
      'database-management-solutions',
      'enterprise-web-applications',
      'event-management-platform',
      'personal-portfolio-website',
    ])
    assert.deepEqual(
      s.posts.map((p) => p.slug),
      ['hello-world'],
    )
    assert.equal(s.skillCategories.length, 9)
    assert.equal(s.skillCategories.flatMap((c) => c.skills).length, 38) // 39 minus the hidden one
    assert.equal(s.experience[0].period, 'Mar 2022 – Present')
    assert.equal(s.degrees.length, 2)
    assert.equal(s.researchInterests.length, 7)
  })

  test('project and post content is mapped and rendered safely', () => {
    const s = JSON.parse(readFileSync(path.join(tmp, 'snap.json'), 'utf8'))
    const p = s.projects.find((x) => x.slug === 'personal-portfolio-website')
    assert.equal(p.hasDetail, true)
    assert.match(p.descriptionHtml, /<strong>React<\/strong>/)
    assert.equal(p.coverUrl, `${url}/storage/v1/object/public/media/projects/portfolio/cover.webp`)
    assert.equal(p.ogImageUrl, p.coverUrl)
    assert.equal(p.seoTitle, 'Portfolio build')
    assert.equal(s.projects.find((x) => x.slug === 'event-management-platform').hasDetail, false)

    const post = s.posts[0]
    assert.ok(!/<script/i.test(post.bodyHtml))
    assert.match(post.bodyHtml, /<h2 id="intro">/)
    assert.match(post.bodyHtml, /rel="noopener noreferrer"/)
    assert.deepEqual(post.tags, ['db', 'security'])
    assert.equal(post.readingMinutes, 1)
  })

  test('refuses a service-role key', async () => {
    for (const key of [jwt('service_role'), 'sb_secret_abc123']) {
      const r = await run({ VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: key })
      assert.equal(r.status, 1)
      assert.match(r.stderr, /SERVICE ROLE|SECRET/)
    }
  })

  test('a failing API stops the build, unless fallback is requested', async () => {
    const bad = { VITE_SUPABASE_URL: 'http://127.0.0.1:9', VITE_SUPABASE_ANON_KEY: jwt('anon') }
    let r = await run(bad)
    assert.equal(r.status, 1)
    assert.match(r.stderr, /Build stopped/)
    r = await run({ ...bad, CONTENT_FALLBACK_ON_ERROR: '1' })
    assert.equal(r.status, 0)
    assert.ok(!existsSync(path.join(tmp, 'snap.json')))
  })

  test('no Supabase variables means local content and no snapshot', async () => {
    const r = await run({})
    assert.equal(r.status, 0)
    assert.match(r.stdout, /using local content/)
    assert.ok(!existsSync(path.join(tmp, 'snap.json')))
  })
})
