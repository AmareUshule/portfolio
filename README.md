# Amare Ushule Anja — Portfolio

Personal portfolio built with Vite, React, TypeScript, and Tailwind CSS v4. Deployed on Cloudflare Pages.

## Requirements

- Node.js 20 or newer
- Git

## Commands

| Command                | Purpose                                                     |
| ---------------------- | ----------------------------------------------------------- |
| `npm install`          | Install dependencies                                        |
| `npm run dev`          | Start the dev server at http://localhost:5173               |
| `npm run build`        | Fetch content, type-check, build and prerender into `dist/` |
| `npm run content`      | Download published content from Supabase (build runs this)  |
| `npm run test:db`      | Database schema and security tests                          |
| `npm run test:content` | Content pipeline tests (fetch, mapping, safety)             |
| `npm run preview`      | Preview the production build locally                        |
| `npm run check`        | Type-check, lint, and verify formatting                     |
| `npm run format`       | Auto-format all files with Prettier                         |

## Structure

```
src/
  components/ui/       Reusable primitives (Button, Card, Badge ...)
  components/layout/   Navbar, Footer, MobileMenu
  sections/            Home page sections (Hero, About, ...)
  pages/               Route-level pages
  data/                Typed content: experience, skills, projects, research
  hooks/  lib/         Shared hooks and utilities
  styles/index.css     Design tokens and Tailwind theme
scripts/               Build steps: fetch-content, prerender, and their tests
functions/api/         Cloudflare Pages Functions, e.g. contact form (Phase 5)
public/                Static assets: robots.txt, images, CV PDF
```

## How content reaches the site

1. `npm run build` first runs `scripts/fetch-content.mjs`. With `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set, it
   downloads published rows and writes `src/content/snapshot.generated.json` (git-ignored). Without them, the site is
   built from the local files in `src/data/`, so the project always builds.
2. If Supabase is configured but unreachable, the build **fails on purpose**, so Cloudflare keeps the previous
   deployment live. Set `CONTENT_FALLBACK_ON_ERROR=1` to build from local data instead.
3. `vite build` bundles the app, then `scripts/prerender.mjs` renders every page to static HTML (one file per route),
   plus `404.html`, `sitemap.xml` and `robots.txt`. Project and article pages exist only for published content.
4. Markdown is converted to HTML at build time with raw HTML disabled.

## Contact form

`src/components/ContactForm.tsx` posts to `functions/api/contact.ts`, a Cloudflare Pages Function. The function checks
the request origin, validates the fields (same rules as the browser, in `src/lib/contactValidation.ts`), drops
honeypot submissions, verifies the Cloudflare Turnstile token, then emails you through Resend. Nothing the visitor
types is ever treated as HTML, and line breaks are stripped from the subject to prevent header injection.

Cloudflare Pages settings (Settings > Environment variables):

| Name                      | Type      | Value                                             |
| ------------------------- | --------- | ------------------------------------------------- |
| `VITE_TURNSTILE_SITE_KEY` | plain     | Turnstile site key (public, needed at build time) |
| `TURNSTILE_SECRET_KEY`    | encrypted | Turnstile secret key                              |
| `RESEND_API_KEY`          | encrypted | Resend API key                                    |
| `CONTACT_TO_EMAIL`        | encrypted | Inbox that receives messages                      |

Test it locally with `npm run build` then `npx wrangler pages dev dist` (put the three secrets in `.dev.vars`).
Run `npm run test:contact` for the handler tests (Node 22.18 or newer).

Only the public anon key is ever used. The fetch script refuses a service-role key.

Full documentation is added in Phase 9.
