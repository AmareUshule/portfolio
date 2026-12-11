import { snapshot } from '@/content/snapshot'

/**
 * Central site configuration. Edit this file to update identity, links and navigation.
 * Anything set to null is hidden from the UI until you provide it.
 */
const profile = snapshot?.profile

const name = profile?.name ?? 'Amare Ushule Anja'

export const site = {
  name,
  initials: name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase(),
  title: profile?.title ?? 'Software Engineer',
  positioning: profile?.positioning ?? 'Full-Stack & Enterprise Application Developer',
  headline:
    profile?.headline ??
    'Building modern digital solutions, enterprise applications, and scalable web technologies.',
  intro:
    profile?.intro ??
    'I am a software engineer based in Addis Ababa. My background spans network and database support, database administration, and web application development, and I am pursuing postgraduate research in network and security.',
  description:
    'Portfolio of Amare Ushule Anja, a software engineer in Addis Ababa building enterprise applications and scalable web technologies.',
  location: profile?.location ?? 'Addis Ababa, Ethiopia',
  url: (import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://amareushule.pages.dev',
  email: profile?.email ?? 'amirushule@gmail.com',
  github: profile?.github ?? 'https://github.com/AmareUshule',
  linkedin: profile?.linkedin ?? 'https://www.linkedin.com/in/mamareu/',
  tiktok: profile?.tiktok ?? 'https://www.tiktok.com/@mamare_tech',
  /** Public URL of the CV (uploaded to Supabase Storage). Null hides the button. */
  cvUrl: (profile?.cvUrl ?? null) as string | null,
  /** Public URL of the profile photo. Null shows a monogram placeholder. */
  photoUrl: (profile?.photoUrl ?? null) as string | null,
  photoAlt: profile?.photoAlt ?? null,
  selectedTechnologies: profile?.selectedTechnologies ?? [
    'React',
    'TypeScript',
    'Java',
    'Spring Boot',
    'ASP.NET Core',
    'PostgreSQL',
    'Oracle',
    'Docker',
  ],
}

export interface NavItem {
  label: string
  to: string
}

export const navItems: NavItem[] = [
  { label: 'About', to: '/about' },
  { label: 'Experience', to: '/experience' },
  { label: 'Skills', to: '/skills' },
  { label: 'Projects', to: '/projects' },
  { label: 'Research', to: '/research' },
  { label: 'Blog', to: '/blog' },
]

/** Every page, used by the mobile menu and footer. */
export const allPages: NavItem[] = [
  { label: 'Home', to: '/' },
  ...navItems.slice(0, 3),
  { label: 'Education', to: '/education' },
  ...navItems.slice(3),
  { label: 'Contact', to: '/contact' },
]
