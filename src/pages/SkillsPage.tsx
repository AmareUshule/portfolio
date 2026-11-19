import { SkillsExplorer } from '@/components/SkillsExplorer'
import { Container } from '@/components/ui/Container'
import { Page } from '@/components/ui/Page'
import { PageHeader } from '@/components/ui/PageHeader'

export default function SkillsPage() {
  return (
    <Page
      title="Skills"
      description="Technical skills of Amare Ushule Anja across frontend, backend, mobile, databases, cloud, networking and security."
      path="/skills"
    >
      <PageHeader
        eyebrow="Skills"
        title="Technologies and disciplines"
        description="Browse by category."
      />
      <Container className="py-16 md:py-24">
        <SkillsExplorer />
      </Container>
    </Page>
  )
}
