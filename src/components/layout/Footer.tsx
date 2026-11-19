import { ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Container } from '@/components/ui/Container'
import { SocialLinks } from '@/components/ui/SocialLinks'
import { allPages, site } from '@/data/site'
import { scrollToTop } from '@/lib/scroll'

// Evaluated in the browser at load time, so the copyright year is always current.
const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface/40">
      <Container className="py-12">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_auto]">
          <div>
            <p className="font-display text-xl font-semibold">{site.name}</p>
            <p className="mt-1 text-muted">{site.title}</p>
            <p className="mt-1 text-sm text-muted">{site.location}</p>
          </div>

          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
              {allPages.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <SocialLinks />
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex min-h-11 items-center gap-2 rounded-control border border-border px-4 text-sm text-muted transition-colors hover:border-accent hover:text-accent"
            >
              <ArrowUp className="size-4" aria-hidden="true" />
              Back to top
            </button>
          </div>
        </div>

        <p className="mt-10 border-t border-border pt-6 text-sm text-muted">
          © {CURRENT_YEAR} {site.name}. All rights reserved.
        </p>
      </Container>
    </footer>
  )
}
