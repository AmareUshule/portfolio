import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Page } from '@/components/ui/Page'

export default function NotFoundPage() {
  return (
    <Page title="Page not found" path="/404">
      <meta name="robots" content="noindex" />
      <Container className="flex min-h-[60vh] flex-col items-start justify-center py-24">
        <p className="font-mono text-xs tracking-widest text-accent uppercase">Error 404</p>
        <h1 className="mt-4 text-4xl font-bold md:text-6xl">Page not found</h1>
        <p className="mt-4 max-w-md text-lg text-muted">
          The page you are looking for does not exist or has moved.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button to="/">Back to home</Button>
          <Button to="/projects" variant="secondary">
            View projects
          </Button>
        </div>
      </Container>
    </Page>
  )
}
