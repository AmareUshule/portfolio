export type ProjectStatus = 'placeholder' | 'planned' | 'in-progress' | 'completed' | 'deployed'

export type ProjectCategory = 'Web' | 'Enterprise' | 'Database' | 'Academic' | 'AI & Security'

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
}

export const statusLabels: Record<ProjectStatus, string> = {
  placeholder: 'Details coming soon',
  planned: 'Planned',
  'in-progress': 'In progress',
  completed: 'Completed',
  deployed: 'Deployed',
}

export const projects: Project[] = [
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
