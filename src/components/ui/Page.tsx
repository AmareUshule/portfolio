import type { ReactNode } from 'react'
import { Seo } from '@/components/ui/Seo'

/**
 * Wrapper for every route: sets SEO metadata and renders the <main> landmark.
 * tabIndex -1 lets the skip link move keyboard focus here.
 */
export function Page({
  title,
  description,
  path,
  children,
}: {
  title?: string
  description?: string
  path: string
  children: ReactNode
}) {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <Seo title={title} description={description} path={path} />
      {children}
    </main>
  )
}
