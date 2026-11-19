import { ResearchTile } from '@/components/ResearchTile'
import { Button } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { researchInterests } from '@/data/research'

export function ResearchFocus() {
  return (
    <Section className="border-t border-border">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeader
          eyebrow="Research"
          title="Research focus"
          description="Postgraduate research interests in network and security, with an emphasis on critical infrastructure."
        />
        <Button to="/research" variant="secondary">
          All research interests
        </Button>
      </div>
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {researchInterests.slice(0, 4).map((interest, index) => (
          <li key={interest.id}>
            <Reveal delay={index * 0.06} className="h-full">
              <ResearchTile interest={interest} />
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  )
}
