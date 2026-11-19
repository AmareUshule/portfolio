import { snapshot } from '@/content/snapshot'
import {
  Cloud,
  Database,
  FlaskConical,
  Globe,
  Layers,
  LayoutDashboard,
  Network,
  Server,
  ShieldCheck,
  Smartphone,
  type LucideIcon,
} from 'lucide-react'

export type SkillTier = 'core' | 'working' | 'familiar'

export interface Skill {
  name: string
  /** Optional. Assign only when confirmed; the UI shows a tier badge only if present. */
  tier?: SkillTier
}

export interface SkillCategory {
  id: string
  label: string
  description: string
  icon: LucideIcon
  skills: Skill[]
}

/** Icon names the database may use (Lucide, kebab-case). Unknown names fall back to Layers. */
const icons: Record<string, LucideIcon> = {
  cloud: Cloud,
  database: Database,
  'flask-conical': FlaskConical,
  globe: Globe,
  layers: Layers,
  'layout-dashboard': LayoutDashboard,
  network: Network,
  server: Server,
  'shield-check': ShieldCheck,
  smartphone: Smartphone,
}

const list = (...names: string[]): Skill[] => names.map((name) => ({ name }))

const localSkillCategories: SkillCategory[] = [
  {
    id: 'frontend',
    label: 'Frontend',
    description: 'Interfaces and client-side applications for the web.',
    icon: LayoutDashboard,
    skills: list('HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'Angular', 'React'),
  },
  {
    id: 'backend',
    label: 'Backend',
    description: 'Server-side applications, APIs and enterprise systems.',
    icon: Server,
    skills: list(
      'Java',
      'Spring Boot',
      'C#',
      'ASP.NET Core',
      'Python',
      'RESTful APIs',
      'Enterprise Systems',
    ),
  },
  {
    id: 'mobile',
    label: 'Mobile',
    description: 'Cross-platform mobile applications.',
    icon: Smartphone,
    skills: list('Flutter', 'Dart'),
  },
  {
    id: 'database',
    label: 'Databases',
    description: 'Relational, NoSQL and distributed data systems, and their administration.',
    icon: Database,
    skills: list(
      'Oracle Database',
      'MySQL',
      'PostgreSQL',
      'SQL Server',
      'MongoDB',
      'NoSQL',
      'Distributed Database Systems',
      'Database Administration',
    ),
  },
  {
    id: 'cloud-devops',
    label: 'Cloud & DevOps',
    description: 'Version control, containers, delivery pipelines and cloud platforms.',
    icon: Cloud,
    skills: list(
      'Git',
      'GitHub',
      'Docker',
      'CI/CD fundamentals',
      'Firebase',
      'Supabase',
      'Cloud Technologies',
    ),
  },
  {
    id: 'networking',
    label: 'Networking',
    description: 'Network administration and support.',
    icon: Network,
    skills: list('Network Administration'),
  },
  {
    id: 'cybersecurity',
    label: 'Cybersecurity',
    description: 'Security practice and postgraduate study in network and security.',
    icon: ShieldCheck,
    skills: list('Cybersecurity'),
  },
  {
    id: 'web-admin',
    label: 'Web Administration',
    description: 'Running, optimizing and improving the discoverability of websites.',
    icon: Globe,
    skills: list(
      'Website Administration',
      'WordPress',
      'SEO',
      'Web Performance Optimization',
      'UI/UX',
    ),
  },
  {
    id: 'research',
    label: 'Research & Emerging',
    description: 'Areas of ongoing study and exploration.',
    icon: FlaskConical,
    skills: list('Distributed Computing', 'Network and Security Research'),
  },
]

export const skillCategories: SkillCategory[] = snapshot
  ? snapshot.skillCategories.map((c) => ({ ...c, icon: icons[c.icon] ?? Layers }))
  : localSkillCategories
