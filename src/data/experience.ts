import { snapshot } from '@/content/snapshot'

export interface Experience {
  id: string
  organization: string
  title: string
  /** Employment period, for example 'Jan 2022 – Present'. Null until verified. */
  period: string | null
  summary: string
  responsibilities: string[]
  technologies: string[]
  achievements: string[]
}

/**
 * Chronological, most recent first.
 * Do not add dates, achievements or measurable results until they are verified.
 */
const localExperience: Experience[] = [
  {
    id: 'eep',
    organization: 'Ethiopian Electric Power',
    title: 'Software Engineer',
    period: null,
    summary: 'Web and digital platform engineering at Ethiopia’s national electric utility.',
    responsibilities: [],
    technologies: [],
    achievements: [],
  },
  {
    id: 'cell-tell',
    organization: 'CELL TELL',
    title: 'Database Expert / Junior DBA',
    period: null,
    summary: 'Database administration and support.',
    responsibilities: [],
    technologies: [],
    achievements: [],
  },
  {
    id: 'wolaita-sodo-mazegaja',
    organization: 'Wolaita Sodo Mazegaja',
    title: 'Junior Network and Database Support',
    period: null,
    summary: 'Network and database support.',
    responsibilities: [],
    technologies: [],
    achievements: [],
  },
]

export const experience: Experience[] = snapshot ? snapshot.experience : localExperience
