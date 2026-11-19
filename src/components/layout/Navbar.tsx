import { useCallback, useEffect, useState } from 'react'
import { Menu } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { MobileMenu } from '@/components/layout/MobileMenu'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { Container } from '@/components/ui/Container'
import { navItems, site } from '@/data/site'
import { cn } from '@/lib/cn'

const MENU_ID = 'mobile-menu'

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the mobile menu if the viewport grows to the desktop layout.
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const onChange = () => {
      if (media.matches) setMenuOpen(false)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 border-b transition-colors duration-200',
          scrolled
            ? 'border-border bg-bg/85 backdrop-blur-md'
            : 'border-transparent bg-transparent',
        )}
      >
        <Container className="flex h-16 items-center justify-between gap-4">
          <Link
            to="/"
            aria-label={`${site.name}, home`}
            className="flex items-center gap-3 rounded-control"
          >
            <span
              aria-hidden="true"
              className="bg-gradient-accent inline-flex size-9 items-center justify-center rounded-control font-display text-sm font-bold text-white"
            >
              {site.initials}
            </span>
            <span className="hidden font-display text-base font-semibold sm:inline">
              {site.name}
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex min-h-11 items-center rounded-control px-3 text-sm font-medium transition-colors duration-150',
                        isActive ? 'text-accent' : 'text-muted hover:text-text',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              to="/contact"
              className="bg-gradient-accent hidden min-h-11 items-center rounded-control px-4 text-sm font-medium text-white transition duration-150 hover:brightness-110 lg:inline-flex"
            >
              Contact
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls={MENU_ID}
              className="inline-flex size-11 items-center justify-center rounded-control border border-border text-muted hover:border-accent hover:text-accent lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>
        </Container>
      </header>

      {/* Rendered outside <header>: its backdrop blur would otherwise become the containing block for the fixed full-screen menu. */}
      <MobileMenu open={menuOpen} onClose={closeMenu} id={MENU_ID} />
    </>
  )
}
