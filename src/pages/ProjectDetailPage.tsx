import { ArrowLeft, ExternalLink } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { GithubIcon } from '@/components/ui/BrandIcons'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Page } from '@/components/ui/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { projects, statusLabels } from '@/data/projects'
import { site } from '@/data/site'
import NotFoundPage from '@/pages/NotFoundPage'

function Block({ title, text }: { title: string; text: string }) {
  if (!text) return null
  return (
    <section>
      <h2 className="text-2xl font-semibold">{title}</h2>
      <p className="mt-3 max-w-2xl text-lg whitespace-pre-line text-muted">{text}</p>
    </section>
  )
}

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const project = projects.find((p) => p.slug === slug)
  if (!project) return <NotFoundPage />

  const path = `/projects/${project.slug}`
  const description = project.seoDescription || project.summary || site.description
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description,
    url: new URL(path, site.url).toString(),
    author: { '@type': 'Person', name: site.name, url: site.url },
    ...(project.technologies.length ? { keywords: project.technologies.join(', ') } : {}),
    ...(project.ogImageUrl ? { image: project.ogImageUrl } : {}),
    ...(project.publishedAt ? { datePublished: project.publishedAt } : {}),
    ...(project.updatedAt ? { dateModified: project.updatedAt } : {}),
  }

  return (
    <Page
      title={project.seoTitle || project.title}
      description={description}
      path={path}
      image={project.ogImageUrl}
      // Projects with nothing but a placeholder summary stay out of search results.
      noindex={!project.hasDetail}
    >
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
      <PageHeader eyebrow={project.category} title={project.title} description={project.summary} />

      <Container className="py-12 md:py-16">
        <Link
          to="/projects"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted hover:text-accent"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All projects
        </Link>

        <div className="mt-6 grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-10">
            {project.coverUrl && (
              <img
                src={project.coverUrl}
                alt={project.coverAlt}
                width={1200}
                height={750}
                fetchPriority="high"
                className="w-full rounded-card border border-border object-cover"
              />
            )}
            <Block title="The problem" text={project.problem} />
            <Block title="The solution" text={project.solution} />
            <Block title="My contribution" text={project.contribution} />

            {project.features.length > 0 && (
              <section>
                <h2 className="text-2xl font-semibold">Key features</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-lg text-muted">
                  {project.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </section>
            )}

            {project.descriptionHtml && (
              <div
                className="prose-content"
                // Rendered from Markdown at build time with raw HTML disabled.
                dangerouslySetInnerHTML={{ __html: project.descriptionHtml }}
              />
            )}

            {project.gallery.length > 0 && (
              <section aria-label="Gallery" className="grid gap-4 sm:grid-cols-2">
                {project.gallery.map((image) => (
                  <img
                    key={image.url}
                    src={image.url}
                    alt={image.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full rounded-card border border-border object-cover"
                  />
                ))}
              </section>
            )}
          </div>

          <aside aria-label="Project facts" className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-card border border-border bg-surface p-6">
              <h2 className="font-mono text-xs tracking-widest text-accent uppercase">Status</h2>
              <div className="mt-3">
                <Badge variant={project.status === 'placeholder' ? 'placeholder' : 'status'}>
                  {statusLabels[project.status]}
                </Badge>
              </div>

              {project.technologies.length > 0 && (
                <>
                  <h2 className="mt-6 font-mono text-xs tracking-widest text-accent uppercase">
                    Technologies
                  </h2>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <li key={tech}>
                        <Badge>{tech}</Badge>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {(project.links.github || project.links.live) && (
                <div className="mt-6 flex flex-col gap-3">
                  {project.links.live && (
                    <Button href={project.links.live} external>
                      <ExternalLink className="size-4" aria-hidden="true" />
                      Live demo
                    </Button>
                  )}
                  {project.links.github && (
                    <Button href={project.links.github} external variant="secondary">
                      <GithubIcon className="size-4" />
                      Source code
                    </Button>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </Container>
    </Page>
  )
}
