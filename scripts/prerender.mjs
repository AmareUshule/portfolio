// Build step (after `vite build` and `vite build --ssr`): turns every route into a real HTML file.
//   dist/index.html, dist/about/index.html, dist/projects/<slug>/index.html, dist/blog/<slug>/index.html ...
// plus dist/404.html, dist/sitemap.xml and dist/robots.txt.
//
// 404.html matters: when it exists and there is no catch-all rewrite, Cloudflare Pages answers unknown
// URLs with a real 404 status instead of a soft-404 home page.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const ssrDir = path.join(root, 'dist-ssr')

const { render, getRoutes, siteUrl } = await import(
  pathToFileURL(path.join(ssrDir, 'entry-server.js')).href
)
const template = readFileSync(path.join(dist, 'index.html'), 'utf8')

const PLACEHOLDER = '<div id="root"></div>'
if (!template.includes(PLACEHOLDER)) throw new Error(`dist/index.html has no ${PLACEHOLDER}`)

// React 19 emits <title>, <meta> and <link> in front of the markup. They belong in <head>.
const HOISTED = /^(?:<title>[\s\S]*?<\/title>|<meta\b[^>]*\/?>|<link\b[^>]*\/?>)/

function splitHead(html) {
  let head = ''
  let rest = html
  for (let m = rest.match(HOISTED); m; m = rest.match(HOISTED)) {
    head += m[0]
    rest = rest.slice(m[0].length)
  }
  return { head, body: rest }
}

function page(url) {
  const { head, body } = splitHead(render(url))
  if (!head.includes('<title>')) throw new Error(`No <title> rendered for ${url}`)
  return template
    .replace('</head>', `${head}</head>`)
    .replace(PLACEHOLDER, `<div id="root">${body}</div>`)
}

const write = (file, content) => {
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, content)
}

const routes = getRoutes()
for (const { path: route } of routes) {
  write(
    route === '/' ? path.join(dist, 'index.html') : path.join(dist, route, 'index.html'),
    page(route),
  )
}
write(path.join(dist, '404.html'), page('/404'))

const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const abs = (p) => new URL(p, siteUrl).toString()
write(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    routes
      .map(
        ({ path: p, lastmod }) =>
          `  <url><loc>${xmlEscape(abs(p))}</loc>${lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : ''}</url>`,
      )
      .join('\n') +
    `\n</urlset>\n`,
)
write(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`)

rmSync(ssrDir, { recursive: true, force: true })
console.log(
  `[prerender] ${routes.length} pages + 404.html, sitemap.xml, robots.txt written to dist/`,
)
