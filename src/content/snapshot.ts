/**
 * Content downloaded from Supabase at build time (see scripts/fetch-content.mjs).
 * The file is generated and git-ignored. When it is missing, `snapshot` is null and the
 * site falls back to the hand-written content in src/data, so the project always builds.
 */
import type { Project } from '@/data/projects'
import type { Post } from '@/data/posts'
import type { Experience } from '@/data/experience'
import type { ResearchInterest } from '@/data/research'
import type { Degree } from '@/data/education'

export interface SnapshotSkillCategory {
  id: string
  label: string
  description: string
  /** Lucide icon name, resolved against an allow-list in src/data/skills.ts. */
  icon: string
  skills: { name: string; tier?: 'core' | 'working' | 'familiar' }[]
}

export interface Snapshot {
  generatedAt: string
  profile: {
    name: string
    title: string
    positioning: string
    headline: string
    intro: string
    about: { heading: string; body: string }[]
    location: string
    email: string | null
    github: string | null
    linkedin: string | null
    tiktok: string | null
    photoUrl: string | null
    photoAlt: string | null
    cvUrl: string | null
    selectedTechnologies: string[]
  }
  projects: Project[]
  posts: Post[]
  experience: Experience[]
  skillCategories: SnapshotSkillCategory[]
  researchInterests: ResearchInterest[]
  degrees: Degree[]
}

const modules = import.meta.glob<Snapshot>('./snapshot.generated.json', {
  eager: true,
  import: 'default',
})

export const snapshot: Snapshot | null = Object.values(modules)[0] ?? null
