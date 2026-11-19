import { snapshot } from '@/content/snapshot'

export interface Post {
  slug: string
  title: string
  excerpt: string
  /** Sanitised HTML rendered from Markdown at build time. */
  bodyHtml: string
  category: string
  tags: string[]
  coverUrl: string | null
  coverAlt: string
  publishedAt: string
  updatedAt: string | null
  readingMinutes: number
  seoTitle: string | null
  seoDescription: string | null
  ogImageUrl: string | null
}

/** Published articles, newest first. Empty until the first post is published in Supabase. */
export const posts: Post[] = snapshot ? snapshot.posts : []

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso))
