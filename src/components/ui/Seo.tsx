import { site } from '@/data/site'

export interface SeoProps {
  /** Page title without the site name. Omit on the home page. */
  title?: string
  description?: string
  /** Route path, for example '/about'. Used for the canonical URL. */
  path: string
  /** Absolute URL of a social preview image. */
  image?: string | null
  type?: 'website' | 'article'
  noindex?: boolean
  /** ISO dates, for articles. */
  publishedTime?: string
  modifiedTime?: string
}

/**
 * Per-page metadata. React 19 hoists <title>, <meta> and <link> into <head> automatically,
 * both in the browser and in the prerendered HTML.
 */
export function Seo({
  title,
  description = site.description,
  path,
  image,
  type = 'website',
  noindex = false,
  publishedTime,
  modifiedTime,
}: SeoProps) {
  const fullTitle = title ? `${title} | ${site.name}` : `${site.name} | ${site.title}`
  const url = new URL(path, site.url).toString()

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex" />}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      {image && <meta property="og:image" content={image} />}
      {publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}
      <meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {image && <meta name="twitter:image" content={image} />}
    </>
  )
}
