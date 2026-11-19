import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { Page } from '@/components/ui/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { Reveal } from '@/components/ui/Reveal'
import { formatDate, posts } from '@/data/posts'
import { site } from '@/data/site'

export default function BlogPage() {
  return (
    <Page
      title="Blog"
      description="Technical writing by Amare Ushule Anja on software engineering, databases, distributed computing and cybersecurity."
      path="/blog"
    >
      <PageHeader
        eyebrow="Blog"
        title="Technical writing"
        description="Software engineering, databases, distributed computing and security."
      />
      <Container className="py-16 md:py-24">
        {posts.length === 0 ? (
          <Card className="mx-auto max-w-xl text-center">
            <h2 className="text-2xl font-semibold">Articles are coming soon</h2>
            <p className="mt-3 text-muted">
              The first posts are in preparation. Updates are shared on LinkedIn in the meantime.
            </p>
            <div className="mt-6 flex justify-center">
              <Button href={site.linkedin} external variant="secondary">
                Follow on LinkedIn
              </Button>
            </div>
          </Card>
        ) : (
          <ul className="mx-auto grid max-w-3xl gap-6">
            {posts.map((post, index) => (
              <li key={post.slug}>
                <Reveal delay={index * 0.05}>
                  <Card interactive className="relative">
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge variant="category">{post.category}</Badge>
                      <p className="font-mono text-xs text-muted">
                        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                        {' · '}
                        {post.readingMinutes} min read
                      </p>
                    </div>
                    <h2 className="mt-4 text-2xl font-semibold">
                      <Link
                        to={`/blog/${post.slug}`}
                        className="after:absolute after:inset-0 after:rounded-card"
                      >
                        {post.title}
                      </Link>
                    </h2>
                    {post.excerpt && <p className="mt-3 text-muted">{post.excerpt}</p>}
                  </Card>
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </Page>
  )
}
