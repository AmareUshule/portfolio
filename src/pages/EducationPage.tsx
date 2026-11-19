import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { Disclosure } from '@/components/ui/Disclosure'
import { Page } from '@/components/ui/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { credentialGroups, degrees } from '@/data/education'

export default function EducationPage() {
  return (
    <Page
      title="Education"
      description="Education of Amare Ushule Anja: BSc in Software Engineering and MSc in Computer Science (Network and Security) at Addis Ababa University."
      path="/education"
    >
      <PageHeader
        eyebrow="Education"
        title="Academic profile"
        description="Software engineering foundations and postgraduate study in network and security."
      />

      <Container className="space-y-16 py-16 md:py-24">
        <section aria-labelledby="degrees-title">
          <h2 id="degrees-title" className="text-2xl font-semibold">
            Degrees
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {degrees.map((degree) => (
              <li key={degree.id}>
                <Card className="h-full">
                  <Badge variant="status">{degree.status}</Badge>
                  <h3 className="mt-4 text-xl font-semibold">{degree.degree}</h3>
                  {degree.id === 'msc' && <p className="mt-1 text-muted">{degree.field}</p>}
                  {degree.institution && <p className="mt-3 text-muted">{degree.institution}</p>}
                  {degree.period && (
                    <p className="mt-3 font-mono text-xs tracking-wider text-accent uppercase">
                      {degree.period}
                    </p>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="credentials-title">
          <h2 id="credentials-title" className="text-2xl font-semibold">
            Certifications and achievements
          </h2>
          <p className="mt-2 max-w-2xl text-muted">
            Certifications, training, awards and publications will appear here.
          </p>
          <div className="mt-6 space-y-3">
            {credentialGroups.map((group) => (
              <Disclosure key={group} title={group}>
                <p className="text-muted">Coming soon.</p>
              </Disclosure>
            ))}
          </div>
        </section>
      </Container>
    </Page>
  )
}
