# Amare Ushule Anja — Portfolio

Personal portfolio built with Vite, React, TypeScript, and Tailwind CSS v4. Deployed on Cloudflare Pages.

## Requirements

- Node.js 20 or newer
- Git

## Commands

| Command           | Purpose                                             |
| ----------------- | --------------------------------------------------- |
| `npm install`     | Install dependencies                                |
| `npm run dev`     | Start the dev server at http://localhost:5173       |
| `npm run build`   | Type-check and create a production build in `dist/` |
| `npm run preview` | Preview the production build locally                |
| `npm run check`   | Type-check, lint, and verify formatting             |
| `npm run format`  | Auto-format all files with Prettier                 |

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
content/blog/          Blog posts (Phase 5)
functions/api/         Cloudflare Pages Functions, e.g. contact form (Phase 5)
public/                Static assets: robots.txt, images, CV PDF
```

Full documentation is added in Phase 9.
