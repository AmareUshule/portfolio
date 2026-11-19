import { Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { site } from '@/data/site'

export function CtaBand() {
  return (
    <section aria-labelledby="cta-title" className="border-t border-border py-16 md:py-24">
      <Container>
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface px-6 py-12 text-center md:px-12 md:py-16">
          <div
            aria-hidden="true"
            className="hero-glow pointer-events-none absolute -top-40 left-1/2 size-[480px] -translate-x-1/2 rounded-full opacity-60"
          />
          <div className="relative">
            <h2 id="cta-title" className="text-3xl font-bold md:text-4xl">
              Let’s build something dependable.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">
              Open to conversations about software engineering, enterprise systems and research
              collaboration.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button to="/contact" className="w-full sm:w-auto">
                Get in touch
              </Button>
              <Button
                href={`mailto:${site.email}`}
                variant="secondary"
                className="w-full sm:w-auto"
              >
                <Mail className="size-4" aria-hidden="true" />
                {site.email}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
