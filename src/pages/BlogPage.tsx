import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { Page } from '@/components/ui/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { site } from '@/data/site'

export default function BlogPage() {
  return (
    <Page
      title="Blog"
      description="Technical writing by Amare Ushule Anja on software engineering, databases, distributed computing and cybersecurity."
      path="/blog"
    >
      <PageHeader
        eyebrow="Blog"
        title="Technical writing"
        description="Software engineering, databases, distributed computing and security."
      />
      <Container className="py-16 md:py-24">
        <Card className="mx-auto max-w-xl text-center">
          <h2 className="text-2xl font-semibold">Articles are coming soon</h2>
          <p className="mt-3 text-muted">
            The first posts are in preparation. Updates are shared on LinkedIn in the meantime.
          </p>
          <div className="mt-6 flex justify-center">
            <Button href={site.linkedin} external variant="secondary">
              Follow on LinkedIn
            </Button>
          </div>
        </Card>
      </Container>
    </Page>
  )
}
