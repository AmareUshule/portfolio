import { snapshot } from '@/content/snapshot'

export type ProjectStatus = 'placeholder' | 'planned' | 'in-progress' | 'completed' | 'deployed'

/** Free text in the database; the known values below get their own card icon. */
export type ProjectCategory = string

export interface Project {
  slug: string
  title: string
  category: ProjectCategory
  summary: string
  technologies: string[]
  /** Only use 'completed' or 'deployed' when that is true. 'placeholder' means details are pending. */
  status: ProjectStatus
  featured: boolean
  links: { github?: string; live?: string }
  /** Sanitised HTML rendered from Markdown at build time. */
  descriptionHtml: string
  problem: string
  solution: string
  contribution: string
  features: string[]
  coverUrl: string | null
  coverAlt: string
  gallery: { url: string; alt: string }[]
  publishedAt: string | null
  updatedAt: string | null
  seoTitle: string | null
  seoDescription: string | null
  ogImageUrl: string | null
  /** True when there is enough content to justify a detail page that search engines should index. */
  hasDetail: boolean
}

type LocalProject = Pick<
  Project,
  'slug' | 'title' | 'category' | 'summary' | 'technologies' | 'status' | 'featured' | 'links'
>

const withDefaults = (p: LocalProject): Project => ({
  ...p,
  descriptionHtml: '',
  problem: '',
  solution: '',
  contribution: '',
  features: [],
  coverUrl: null,
  coverAlt: '',
  gallery: [],
  publishedAt: null,
  updatedAt: null,
  seoTitle: null,
  seoDescription: null,
  ogImageUrl: null,
  hasDetail: false,
})

export const statusLabels: Record<ProjectStatus, string> = {
  placeholder: 'Details coming soon',
  planned: 'Planned',
  'in-progress': 'In progress',
  completed: 'Completed',
  deployed: 'Deployed',
}

const localProjects: LocalProject[] = [
  {
    slug: 'event-management-platform',
    title: 'Event Management Platform',
    category: 'Web',
    summary: 'Event management platform. Description, screenshots and links will be added.',
    technologies: [],
    status: 'placeholder',
    featured: true,
    links: {},
  },
  {
    slug: 'enterprise-web-applications',
    title: 'Enterprise Web Applications',
    category: 'Enterprise',
    summary: 'Enterprise web application work. Non-confidential details will be added.',
    technologies: [],
    status: 'placeholder',
    featured: true,
    links: {},
  },
  {
    slug: 'database-management-solutions',
    title: 'Database Management Solutions',
    category: 'Database',
    summary: 'Database administration and management solutions. Details will be added.',
    technologies: [],
    status: 'placeholder',
    featured: false,
    links: {},
  },
  {
    slug: 'personal-portfolio-website',
    title: 'Personal Portfolio Website',
    category: 'Web',
    summary:
      'This website: a responsive, accessible portfolio with dark and light themes, built as a modern static site.',
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Cloudflare Pages'],
    status: 'in-progress',
    featured: true,
    links: {},
  },
  {
    slug: 'academic-research-projects',
    title: 'Academic and Research Projects',
    category: 'Academic',
    summary: 'Coursework and research projects from postgraduate study. Details will be added.',
    technologies: [],
    status: 'placeholder',
    featured: false,
    links: {},
  },
  {
    slug: 'ai-cybersecurity-projects',
    title: 'AI and Cybersecurity Projects',
    category: 'AI & Security',
    summary: 'Future work at the intersection of artificial intelligence and cybersecurity.',
    technologies: [],
    status: 'planned',
    featured: false,
    links: {},
  },
]

/** Published projects: from Supabase when a snapshot exists, otherwise the local list above. */
export const projects: Project[] = snapshot ? snapshot.projects : localProjects.map(withDefaults)
