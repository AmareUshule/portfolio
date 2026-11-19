// Pure transformation: Supabase rows -> the content snapshot the site is built from.
// No network, no file access, so it can be unit-tested. Node 20+, plain JavaScript.
import MarkdownIt from 'markdown-it'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// ---------- Markdown (raw HTML is disabled, so authored text cannot inject markup) ----------

function slugifyHeading(text) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  )
}

function createMarkdown() {
  const md = new MarkdownIt({ html: false, linkify: true, typographer: false })

  // Stable ids on headings so sections can be linked to.
  md.core.ruler.push('heading_ids', (state) => {
    const used = new Map()
    const tokens = state.tokens
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type !== 'heading_open') continue
      const base = slugifyHeading(tokens[i + 1]?.content ?? '')
      const n = used.get(base) ?? 0
      used.set(base, n + 1)
      tokens[i].attrSet('id', n === 0 ? base : `${base}-${n + 1}`)
    }
  })

  // External links open safely; images load lazily.
  md.core.ruler.push('safe_links_and_images', (state) => {
    for (const block of state.tokens) {
      for (const token of block.children ?? []) {
        if (token.type === 'link_open') {
          const href = token.attrGet('href') ?? ''
          if (/^https?:\/\//i.test(href)) {
            token.attrSet('target', '_blank')
            token.attrSet('rel', 'noopener noreferrer')
          }
        } else if (token.type === 'image') {
          token.attrSet('loading', 'lazy')
          token.attrSet('decoding', 'async')
        }
      }
    }
  })
  return md
}

const md = createMarkdown()
export const renderMarkdown = (source) => (source ? md.render(source) : '')

export function readingMinutes(source) {
  const words = (source.match(/\S+/g) ?? []).length
  return Math.max(1, Math.ceil(words / 200))
}

// ---------- Small helpers ----------

const mediaUrl = (supabaseUrl, path) =>
  path ? `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/media/${path}` : null

const monthYear = (iso) => {
  const [y, m] = String(iso).split('-')
  return `${MONTHS[Number(m) - 1]} ${y}`
}

function experiencePeriod(row) {
  if (!row.start_date && !row.end_date) return row.is_current ? 'Present' : null
  const start = row.start_date ? monthYear(row.start_date) : null
  const end = row.is_current ? 'Present' : row.end_date ? monthYear(row.end_date) : null
  if (start && end) return `${start} – ${end}`
  return start ?? end
}

function degreePeriod(row) {
  const { start_year: s, end_year: e, status } = row
  if (!s && !e) return null
  const end = e ?? (status === 'In progress' ? 'Present' : null)
  return s && end ? `${s} – ${end}` : String(s ?? e)
}

const bySort = (a, b) => a.sort_order - b.sort_order

// ---------- Main transform ----------

/**
 * @param {Record<string, any[]>} rows  Rows per table, as returned by the REST API.
 * @param {{ supabaseUrl: string, now?: Date }} options
 */
export function buildSnapshot(rows, { supabaseUrl, now = new Date() }) {
  // Defence in depth: row-level security already hides unpublished rows from the anon key,
  // but if the wrong key were ever used these filters keep drafts out of the public site.
  const projects = (rows.projects ?? []).filter((r) => r.published)
  const posts = (rows.posts ?? []).filter(
    (r) => r.status === 'published' && r.published_at && new Date(r.published_at) <= now,
  )
  const visible = (name) => (rows[name] ?? []).filter((r) => r.visible).sort(bySort)

  const p = rows.profile?.[0]
  if (!p) throw new Error('The profile table has no row. Run supabase/seed.sql first.')

  const about = Array.isArray(p.about_sections) ? p.about_sections : []

  const categories = visible('skill_categories')
  const skills = visible('skills')

  return {
    generatedAt: now.toISOString(),
    profile: {
      name: p.full_name,
      title: p.job_title,
      positioning: p.positioning,
      headline: p.headline,
      intro: p.intro,
      about: about
        .filter((s) => s && typeof s.heading === 'string' && typeof s.body === 'string')
        .map((s) => ({ heading: s.heading, body: s.body })),
      location: p.location,
      email: p.email,
      github: p.github_url,
      linkedin: p.linkedin_url,
      photoUrl: mediaUrl(supabaseUrl, p.photo_path),
      photoAlt: p.photo_alt,
      cvUrl: mediaUrl(supabaseUrl, p.cv_path),
      selectedTechnologies: p.selected_technologies ?? [],
    },

    projects: projects
      .sort(
        (a, b) =>
          a.sort_order - b.sort_order ||
          String(b.published_at).localeCompare(String(a.published_at)),
      )
      .map((r) => {
        const gallery = (Array.isArray(r.gallery) ? r.gallery : [])
          .filter((g) => g && typeof g.path === 'string')
          .map((g) => ({ url: mediaUrl(supabaseUrl, g.path), alt: String(g.alt ?? '') }))
        const descriptionHtml = renderMarkdown(r.description_md)
        const hasDetail = Boolean(
          descriptionHtml ||
          r.problem ||
          r.solution ||
          r.contribution ||
          r.features.length ||
          r.cover_image_path ||
          gallery.length,
        )
        return {
          slug: r.slug,
          title: r.title,
          category: r.category,
          summary: r.summary,
          descriptionHtml,
          problem: r.problem,
          solution: r.solution,
          contribution: r.contribution,
          features: r.features,
          technologies: r.technologies,
          status: r.status,
          featured: r.featured,
          links: {
            ...(r.github_url ? { github: r.github_url } : {}),
            ...(r.live_url ? { live: r.live_url } : {}),
          },
          coverUrl: mediaUrl(supabaseUrl, r.cover_image_path),
          coverAlt: r.cover_alt ?? '',
          gallery,
          publishedAt: r.published_at,
          updatedAt: r.updated_at,
          seoTitle: r.seo_title,
          seoDescription: r.seo_description,
          ogImageUrl: mediaUrl(supabaseUrl, r.og_image_path ?? r.cover_image_path),
          hasDetail,
        }
      }),

    posts: posts
      .sort((a, b) => String(b.published_at).localeCompare(String(a.published_at)))
      .map((r) => ({
        slug: r.slug,
        title: r.title,
        excerpt: r.excerpt,
        bodyHtml: renderMarkdown(r.body_md),
        category: r.category,
        tags: r.tags,
        coverUrl: mediaUrl(supabaseUrl, r.cover_image_path),
        coverAlt: r.cover_alt ?? '',
        publishedAt: r.published_at,
        updatedAt: r.updated_at,
        readingMinutes: readingMinutes(r.body_md),
        seoTitle: r.seo_title,
        seoDescription: r.seo_description,
        ogImageUrl: mediaUrl(supabaseUrl, r.og_image_path ?? r.cover_image_path),
      })),

    experience: visible('experience').map((r) => ({
      id: r.id,
      organization: r.organization,
      title: r.title,
      period: experiencePeriod(r),
      summary: r.summary,
      responsibilities: r.responsibilities,
      technologies: r.technologies,
      achievements: r.achievements,
    })),

    skillCategories: categories.map((c) => ({
      id: c.slug,
      label: c.label,
      description: c.description,
      icon: c.icon,
      skills: skills
        .filter((s) => s.category_id === c.id)
        .map((s) => ({ name: s.name, ...(s.tier ? { tier: s.tier } : {}) })),
    })),

    researchInterests: visible('research_interests').map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
    })),

    degrees: visible('education').map((r) => ({
      id: r.id,
      degree: r.degree,
      field: r.field,
      institution: r.institution,
      period: degreePeriod(r),
      status: r.status,
    })),
  }
}
