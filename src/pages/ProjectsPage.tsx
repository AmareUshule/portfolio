import { ProjectCard } from '@/components/ProjectCard'
import { Container } from '@/components/ui/Container'
import { Page } from '@/components/ui/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { Reveal } from '@/components/ui/Reveal'
import { projects } from '@/data/projects'

export default function ProjectsPage() {
  return (
    <Page
      title="Projects"
      description="Selected projects by Amare Ushule Anja: web platforms, enterprise applications, database solutions and research."
      path="/projects"
    >
      <PageHeader
        eyebrow="Projects"
        title="Selected work"
        description="Web platforms, enterprise applications, database solutions and research."
      />
      <Container className="py-16 md:py-24">
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <li key={project.slug}>
              <Reveal delay={(index % 3) * 0.06} className="h-full">
                <ProjectCard project={project} />
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </Page>
  )
}
