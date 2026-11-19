/**
 * Central site configuration. Edit this file to update identity, links and navigation.
 * Anything set to null is hidden from the UI until you provide it.
 */
export const site = {
  name: 'Amare Ushule Anja',
  initials: 'AU',
  title: 'Software Engineer',
  positioning: 'Full-Stack & Enterprise Application Developer',
  headline:
    'Building modern digital solutions, enterprise applications, and scalable web technologies.',
  intro:
    'I am a software engineer based in Addis Ababa. My background spans network and database support, database administration, and web application development, and I am pursuing postgraduate research in network and security.',
  description:
    'Portfolio of Amare Ushule Anja, a software engineer in Addis Ababa building enterprise applications and scalable web technologies.',
  location: 'Addis Ababa, Ethiopia',
  url: (import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://amareushule.pages.dev',
  email: 'amirushule@gmail.com',
  github: 'https://github.com/AmareUshule',
  linkedin: 'https://www.linkedin.com/in/mamareu/',
  /** Path to the CV in /public, for example '/docs/Amare-Ushule-Anja-CV.pdf'. Null hides the button. */
  cvUrl: null as string | null,
  /** Path to a profile photo in /public/images. Null shows a monogram placeholder. */
  photoUrl: null as string | null,
  selectedTechnologies: [
    'React',
    'TypeScript',
    'Java',
    'Spring Boot',
    'ASP.NET Core',
    'PostgreSQL',
    'Oracle',
    'Docker',
  ],
} as const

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
