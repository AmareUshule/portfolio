import { Card } from '@/components/ui/Card'
import type { ResearchInterest } from '@/data/research'

export function ResearchTile({ interest }: { interest: ResearchInterest }) {
  return (
    <Card className="h-full">
      <h3 className="text-lg font-semibold">{interest.title}</h3>
      <p className="mt-2 text-muted">{interest.description}</p>
    </Card>
  )
}
