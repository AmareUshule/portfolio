import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Container } from '@/components/ui/Container'
import { Page } from '@/components/ui/Page'
import { formatDate, posts } from '@/data/posts'
import { site } from '@/data/site'
import NotFoundPage from '@/pages/NotFoundPage'

export default function PostPage() {
  const { slug } = useParams()
  const post = posts.find((p) => p.slug === slug)
  if (!post) return <NotFoundPage />

  const path = `/blog/${post.slug}`
  const url = new URL(path, site.url).toString()
  const description = post.seoDescription || post.excerpt || site.description
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description,
    url,
    mainEntityOfPage: url,
    datePublished: post.publishedAt,
    ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
    author: { '@type': 'Person', name: site.name, url: site.url },
    ...(post.ogImageUrl ? { image: post.ogImageUrl } : {}),
    ...(post.tags.length ? { keywords: post.tags.join(', ') } : {}),
  }

  return (
    <Page
      title={post.seoTitle || post.title}
      description={description}
      path={path}
      type="article"
      image={post.ogImageUrl}
      publishedTime={post.publishedAt}
      modifiedTime={post.updatedAt ?? undefined}
    >
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
      <article>
        <header className="border-b border-border pt-16 pb-12 md:pt-24 md:pb-16">
          <Container className="max-w-3xl">
            <Link
              to="/blog"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted hover:text-accent"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              All articles
            </Link>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Badge variant="category">{post.category}</Badge>
              <p className="font-mono text-xs text-muted">
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                {' · '}
                {post.readingMinutes} min read
              </p>
            </div>
            <h1 className="mt-5 text-4xl font-bold md:text-5xl">{post.title}</h1>
            {post.excerpt && <p className="mt-4 text-lg text-muted">{post.excerpt}</p>}
          </Container>
        </header>

        <Container className="max-w-3xl py-12 md:py-16">
          {post.coverUrl && (
            <img
              src={post.coverUrl}
              alt={post.coverAlt}
              width={1200}
              height={630}
              fetchPriority="high"
              className="mb-10 w-full rounded-card border border-border object-cover"
            />
          )}
          <div
            className="prose-content"
            // Rendered from Markdown at build time with raw HTML disabled.
            dangerouslySetInnerHTML={{ __html: post.bodyHtml }}
          />
          {post.tags.length > 0 && (
            <ul
              aria-label="Tags"
              className="mt-10 flex flex-wrap gap-2 border-t border-border pt-6"
            >
              {post.tags.map((tag) => (
                <li key={tag}>
                  <Badge>{tag}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Container>
      </article>
    </Page>
  )
}
