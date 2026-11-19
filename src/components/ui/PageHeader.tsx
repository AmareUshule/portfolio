import { Container } from '@/components/ui/Container'
import { SectionHeader } from '@/components/ui/SectionHeader'

/** Standard top-of-page heading block for inner pages. */
export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description?: string
}) {
  return (
    <header className="border-b border-border pt-16 pb-12 md:pt-24 md:pb-16">
      <Container>
        <SectionHeader as="h1" eyebrow={eyebrow} title={title} description={description} />
      </Container>
    </header>
  )
}
