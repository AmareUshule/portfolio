export interface Degree {
  id: string
  degree: string
  field: string
  institution: string | null
  period: string | null
  status: 'In progress' | 'Completed'
}

export const degrees: Degree[] = [
  {
    id: 'msc',
    degree: 'MSc in Computer Science',
    field: 'Network and Security',
    institution: 'Addis Ababa University',
    period: null,
    status: 'In progress',
  },
  {
    id: 'bsc',
    degree: 'BSc in Software Engineering',
    field: 'Software Engineering',
    institution: null,
    period: null,
    status: 'Completed',
  },
]

/** Placeholder groups. Replace the body with real entries once credentials are confirmed. */
export const credentialGroups = [
  'Professional certifications',
  'Training',
  'Technical achievements',
  'Academic accomplishments',
  'Awards',
  'Publications',
] as const
