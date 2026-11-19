import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { PageTransition } from '@/components/layout/PageTransition'
import { ScrollManager } from '@/components/layout/ScrollManager'
import { endInitialLoad } from '@/lib/firstLoad'

export function Layout() {
  const { pathname } = useLocation()
  // The first navigation ends the "initial load" window, before the new page renders its animations.
  const [firstPath] = useState(pathname)
  if (firstPath !== pathname) endInitialLoad()

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-[60] rounded-control bg-accent px-4 py-2 font-medium text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Navbar />
      <ScrollManager />
      <PageTransition key={pathname}>
        <Outlet />
      </PageTransition>
      <Footer />
    </div>
  )
}
