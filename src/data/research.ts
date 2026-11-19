import { snapshot } from '@/content/snapshot'

export interface ResearchInterest {
  id: string
  title: string
  description: string
}

const localResearchInterests: ResearchInterest[] = [
  {
    id: 'ai-cybersecurity',
    title: 'Artificial Intelligence in Cybersecurity',
    description: 'Applying machine learning to detect, analyze and respond to security threats.',
  },
  {
    id: 'critical-infrastructure',
    title: 'Critical Infrastructure Security',
    description: 'Protecting the systems that societies and economies depend on.',
  },
  {
    id: 'scada-ics',
    title: 'SCADA and Industrial Control Systems',
    description: 'Security of the control systems that operate physical processes.',
  },
  {
    id: 'power-systems',
    title: 'Power System Cybersecurity',
    description: 'Cyber resilience for electric power generation, transmission and distribution.',
  },
  {
    id: 'distributed-computing',
    title: 'Distributed Computing',
    description: 'Designing and reasoning about systems that run across many machines.',
  },
  {
    id: 'network-security',
    title: 'Network Security',
    description: 'Securing network architectures, protocols and traffic.',
  },
  {
    id: 'enterprise-databases',
    title: 'Enterprise Database Systems',
    description: 'Reliability, performance and security of large-scale data platforms.',
  },
]

export const researchInterests: ResearchInterest[] = snapshot
  ? snapshot.researchInterests
  : localResearchInterests

/** Output types the Research page can hold. Add real entries to the relevant list when available. */
export const researchOutputGroups = [
  'Research proposals',
  'Published papers',
  'Conference presentations',
  'Technical articles',
  'Academic projects',
  'Downloadable research documents',
] as const
