import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Reveal } from '@/components/ui/Reveal'
import { experience } from '@/data/experience'

/** Vertical career timeline. `compact` shows only role, organization, period and summary. */
export function ExperienceTimeline({ compact = false }: { compact?: boolean }) {
  return (
    <ol className="relative ml-2 border-l border-border md:ml-3">
      {experience.map((item, index) => (
        <li key={item.id} className="relative pb-8 pl-6 last:pb-0 md:pl-10">
          <span
            aria-hidden="true"
            className="absolute top-7 -left-[7px] size-3.5 rounded-full border-2 border-accent bg-bg"
          />
          <Reveal delay={index * 0.05}>
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div>
                  <h3 className="text-xl font-semibold">{item.title}</h3>
                  <p className="mt-1 text-muted">{item.organization}</p>
                </div>
                {item.period ? (
                  <p className="font-mono text-xs tracking-wider text-accent uppercase">
                    {item.period}
                  </p>
                ) : (
                  <Badge variant="placeholder">Dates to be added</Badge>
                )}
              </div>

              <p className="mt-4 text-muted">{item.summary}</p>

              {!compact && (
                <div className="mt-6 space-y-6 border-t border-border pt-6">
                  <div>
                    <h4 className="font-sans text-sm font-semibold">Responsibilities</h4>
                    {item.responsibilities.length > 0 ? (
                      <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
                        {item.responsibilities.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-muted">Details will be added.</p>
                    )}
                  </div>

                  {item.technologies.length > 0 && (
                    <div>
                      <h4 className="font-sans text-sm font-semibold">Technologies</h4>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {item.technologies.map((tech) => (
                          <li key={tech}>
                            <Badge>{tech}</Badge>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {item.achievements.length > 0 && (
                    <div>
                      <h4 className="font-sans text-sm font-semibold">Achievements</h4>
                      <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
                        {item.achievements.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </Card>
          </Reveal>
        </li>
      ))}
    </ol>
  )
}
