import {
  Briefcase,
  Database,
  ExternalLink,
  GraduationCap,
  Globe,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { GithubIcon } from '@/components/ui/BrandIcons'
import { Card } from '@/components/ui/Card'
import { statusLabels, type Project, type ProjectCategory } from '@/data/projects'

const categoryIcons: Record<ProjectCategory, LucideIcon> = {
  Web: Globe,
  Enterprise: Briefcase,
  Database: Database,
  Academic: GraduationCap,
  'AI & Security': ShieldCheck,
}

export function ProjectCard({ project }: { project: Project }) {
  const { title, category, summary, technologies, status, links } = project
  const Icon = categoryIcons[category]
  const hasLinks = Boolean(links.github || links.live)

  return (
    <Card interactive={hasLinks} className="flex h-full flex-col p-0">
      {/* Thumbnail placeholder until screenshots or mockups are supplied */}
      <div
        aria-hidden="true"
        className="hero-grid flex aspect-[16/10] items-center justify-center rounded-t-card border-b border-border bg-surface-2"
      >
        <Icon className="size-10 text-accent/70" />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="category">{category}</Badge>
          <Badge variant={status === 'placeholder' ? 'placeholder' : 'status'}>
            {statusLabels[status]}
          </Badge>
        </div>

        <h3 className="mt-5 text-xl font-semibold">{title}</h3>
        <p className="mt-3 text-muted">{summary}</p>

        {technologies.length > 0 && (
          <ul aria-label="Technologies" className="mt-5 flex flex-wrap gap-2">
            {technologies.map((tech) => (
              <li key={tech}>
                <Badge>{tech}</Badge>
              </li>
            ))}
          </ul>
        )}

        {hasLinks && (
          <div className="mt-auto flex gap-4 pt-6 text-sm font-medium">
            {links.github && (
              <a
                href={links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-muted hover:text-accent"
              >
                <GithubIcon className="size-4" />
                Source
              </a>
            )}
            {links.live && (
              <a
                href={links.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-muted hover:text-accent"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                Live demo
              </a>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}
