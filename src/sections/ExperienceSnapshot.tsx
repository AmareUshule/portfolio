import { ExperienceTimeline } from '@/components/ExperienceTimeline'
import { Button } from '@/components/ui/Button'
import { Section } from '@/components/ui/Section'
import { SectionHeader } from '@/components/ui/SectionHeader'

export function ExperienceSnapshot() {
  return (
    <Section className="border-t border-border">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeader eyebrow="Experience" title="Career snapshot" />
        <Button to="/experience" variant="secondary">
          Full timeline
        </Button>
      </div>
      <div className="mt-12 max-w-3xl">
        <ExperienceTimeline compact />
      </div>
    </Section>
  )
}
