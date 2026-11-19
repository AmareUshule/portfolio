import { ExperienceTimeline } from '@/components/ExperienceTimeline'
import { Container } from '@/components/ui/Container'
import { Page } from '@/components/ui/Page'
import { PageHeader } from '@/components/ui/PageHeader'

export default function ExperiencePage() {
  return (
    <Page
      title="Experience"
      description="Professional experience of Amare Ushule Anja: software engineering at Ethiopian Electric Power, plus database and network roles."
      path="/experience"
    >
      <PageHeader
        eyebrow="Experience"
        title="Professional timeline"
        description="From network and database support to software engineering."
      />
      <Container className="max-w-[1200px] py-16 md:py-24">
        <div className="max-w-3xl">
          <ExperienceTimeline />
        </div>
      </Container>
    </Page>
  )
}
