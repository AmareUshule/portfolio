import { ResearchTile } from '@/components/ResearchTile'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { Page } from '@/components/ui/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { researchInterests, researchOutputGroups } from '@/data/research'

export default function ResearchPage() {
  return (
    <Page
      title="Research"
      description="Research interests of Amare Ushule Anja: AI in cybersecurity, critical infrastructure and power system security, SCADA, distributed computing and network security."
      path="/research"
    >
      <PageHeader
        eyebrow="Research"
        title="Research interests"
        description="Postgraduate research in network and security, with a focus on critical infrastructure."
      />

      <Container className="space-y-16 py-16 md:py-24">
        <section aria-labelledby="interests-title">
          <h2 id="interests-title" className="text-2xl font-semibold">
            Areas of interest
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {researchInterests.map((interest) => (
              <li key={interest.id}>
                <ResearchTile interest={interest} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="outputs-title">
          <h2 id="outputs-title" className="text-2xl font-semibold">
            Publications and outputs
          </h2>
          <p className="mt-2 max-w-2xl text-muted">
            Papers, proposals, presentations and documents will be listed here, with DOI and
            download links where available.
          </p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {researchOutputGroups.map((group) => (
              <li key={group}>
                <Card className="h-full">
                  <h3 className="text-lg font-semibold">{group}</h3>
                  <p className="mt-2 text-sm text-muted">Coming soon.</p>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </Page>
  )
}
