import { site } from '@/data/site'

interface SeoProps {
  /** Page title without the site name. Omit on the home page. */
  title?: string
  description?: string
  /** Route path, for example '/about'. Used for the canonical URL. */
  path: string
}

/**
 * Per-page metadata. React 19 hoists <title>, <meta> and <link> into <head> automatically.
 */
export function Seo({ title, description = site.description, path }: SeoProps) {
  const fullTitle = title ? `${title} | ${site.name}` : `${site.name} | ${site.title}`
  const url = new URL(path, site.url).toString()

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta name="twitter:card" content="summary" />
    </>
  )
}
