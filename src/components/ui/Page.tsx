import type { ReactNode } from 'react'
import { Seo, type SeoProps } from '@/components/ui/Seo'

/**
 * Wrapper for every route: sets SEO metadata and renders the <main> landmark.
 * tabIndex -1 lets the skip link move keyboard focus here.
 */
export function Page({ children, ...seo }: SeoProps & { children: ReactNode }) {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <Seo {...seo} />
      {children}
    </main>
  )
}
