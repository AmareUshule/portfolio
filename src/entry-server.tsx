import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App.tsx'
import { posts } from '@/data/posts'
import { projects } from '@/data/projects'
import { site } from '@/data/site'

/** Static pages, in sitemap order. */
const staticRoutes = [
  '/',
  '/about',
  '/experience',
  '/skills',
  '/projects',
  '/education',
  '/research',
  '/blog',
  '/contact',
]

/** Every URL that gets its own prerendered HTML file, with the date it last changed (if known). */
export function getRoutes(): { path: string; lastmod?: string }[] {
  return [
    ...staticRoutes.map((path) => ({ path })),
    ...projects
      .filter((p) => p.hasDetail)
      .map((p) => ({ path: `/projects/${p.slug}`, lastmod: p.updatedAt ?? undefined })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, lastmod: p.updatedAt ?? p.publishedAt })),
  ]
}

export const siteUrl = site.url

/** Renders one route to an HTML string. React 19 puts <title>/<meta>/<link> first; the caller moves them to <head>. */
export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  )
}
