import { ArrowRight, Download, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SocialLinks } from '@/components/ui/SocialLinks'
import { site } from '@/data/site'

function ProfilePhoto() {
  if (site.photoUrl) {
    return (
      <img
        src={site.photoUrl}
        alt={site.photoAlt ?? `Portrait of ${site.name}`}
        width={480}
        height={600}
        fetchPriority="high"
        className="aspect-[4/5] w-full rounded-2xl border border-border object-cover shadow-[0_0_80px_-24px_var(--accent)]"
      />
    )
  }

  return (
    <div
      role="img"
      aria-label="Profile photo placeholder"
      className="flex aspect-[4/5] w-full items-center justify-center rounded-2xl border border-border bg-surface-2 shadow-[0_0_80px_-24px_var(--accent)]"
    >
      <span className="text-gradient font-display text-7xl font-bold">{site.initials}</span>
    </div>
  )
}

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="hero-glow pointer-events-none absolute -top-48 left-1/2 size-[720px] -translate-x-1/2 rounded-full"
      />

      <Container className="relative grid items-center gap-10 pt-10 pb-12 md:pt-16 lg:grid-cols-[1.35fr_1fr] lg:gap-16 lg:pt-24 lg:pb-20">
        <div className="order-2 lg:order-1">
          <p className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-muted uppercase">
            <MapPin className="size-4 text-accent" aria-hidden="true" />
            {site.location}
          </p>

          <h1
            id="hero-title"
            className="mt-5 text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.05] font-bold"
          >
            {site.name}
          </h1>
          <p className="text-gradient mt-3 font-display text-2xl font-semibold md:text-3xl">
            {site.title}
          </p>
          <p className="mt-1 text-muted">{site.positioning}</p>

          <p className="mt-6 max-w-xl text-lg text-text">{site.headline}</p>
          <p className="mt-4 max-w-xl text-muted">{site.intro}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button to="/projects" className="w-full sm:w-auto">
              Explore My Work
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
            {site.cvUrl && (
              <Button href={site.cvUrl} download variant="secondary" className="w-full sm:w-auto">
                <Download className="size-4" aria-hidden="true" />
                Download CV
              </Button>
            )}
            <Button
              to="/contact"
              variant={site.cvUrl ? 'ghost' : 'secondary'}
              className="w-full sm:w-auto"
            >
              Contact Me
            </Button>
          </div>

          <SocialLinks className="mt-8" />
        </div>

        <div className="order-1 flex justify-center lg:order-2 lg:justify-end">
          <div className="w-44 sm:w-56 lg:w-full lg:max-w-sm">
            <ProfilePhoto />
          </div>
        </div>
      </Container>

      <Container className="relative pb-12 md:pb-16">
        <p className="font-mono text-xs tracking-widest text-muted uppercase">
          Selected technologies
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {site.selectedTechnologies.map((tech) => (
            <li
              key={tech}
              className="rounded-full border border-border bg-surface px-3.5 py-1.5 font-mono text-xs"
            >
              {tech}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
