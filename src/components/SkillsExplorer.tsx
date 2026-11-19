import { useRef, useState, type KeyboardEvent } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { skillCategories, type SkillTier } from '@/data/skills'
import { cn } from '@/lib/cn'

const tierLabels: Record<SkillTier, string> = {
  core: 'Core',
  working: 'Working',
  familiar: 'Familiar',
}

/** Accessible tabs: arrow keys, Home and End move between categories (WAI-ARIA tabs pattern). */
export function SkillsExplorer() {
  const [activeId, setActiveId] = useState(skillCategories[0].id)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const activeIndex = skillCategories.findIndex((category) => category.id === activeId)
  const active = skillCategories[activeIndex]
  const ActiveIcon = active.icon

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = skillCategories.length - 1
    let next: number
    if (event.key === 'ArrowRight') next = activeIndex === last ? 0 : activeIndex + 1
    else if (event.key === 'ArrowLeft') next = activeIndex === 0 ? last : activeIndex - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    else return

    event.preventDefault()
    const target = skillCategories[next]
    setActiveId(target.id)
    tabRefs.current[target.id]?.focus()
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label="Skill categories"
        onKeyDown={onKeyDown}
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-3 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
      >
        {skillCategories.map((category) => {
          const selected = category.id === activeId
          const Icon = category.icon
          return (
            <button
              key={category.id}
              ref={(node) => {
                tabRefs.current[category.id] = node
              }}
              type="button"
              role="tab"
              id={`skills-tab-${category.id}`}
              aria-selected={selected}
              aria-controls={`skills-panel-${category.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(category.id)}
              className={cn(
                'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-control border px-4 text-sm font-medium transition-colors duration-150',
                selected
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-border text-muted hover:border-accent/60 hover:text-text',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {category.label}
            </button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        id={`skills-panel-${active.id}`}
        aria-labelledby={`skills-tab-${active.id}`}
        tabIndex={0}
        className="mt-6 rounded-card outline-offset-4"
      >
        <div className="flex items-start gap-4">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-control bg-accent/10 text-accent">
            <ActiveIcon className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-2xl font-semibold">{active.label}</h2>
            <p className="mt-1 text-muted">{active.description}</p>
          </div>
        </div>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {active.skills.map((skill) => (
            <li key={skill.name}>
              <Card className="flex min-h-16 items-center justify-between gap-3 p-4">
                <span className="font-medium">{skill.name}</span>
                {skill.tier && <Badge variant="status">{tierLabels[skill.tier]}</Badge>}
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
