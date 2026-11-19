import { Database, Globe, Layers, type LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { SectionHeader } from '@/components/ui/SectionHeader'

const capabilities: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: 'Enterprise Applications',
    description:
      'Designing and building enterprise-grade applications with Java, Spring Boot, C# and ASP.NET Core.',
    icon: Layers,
  },
  {
    title: 'Web & Mobile',
    description:
      'Responsive web interfaces with React, TypeScript and Angular, and cross-platform apps with Flutter.',
    icon: Globe,
  },
  {
    title: 'Databases & Secure Systems',
    description:
      'Relational and NoSQL data platforms, approached with a security mindset shaped by network and security research.',
    icon: Database,
  },
]

export function WhatIDo() {
  return (
    <Section labelledBy="what-i-do-title" className="border-t border-border">
      <SectionHeader
        eyebrow="What I do"
        title="Engineering across the stack"
        description="From data and networks to the interfaces people use."
      />
      <h2 id="what-i-do-title" className="sr-only">
        What I do
      </h2>
      <ul className="mt-12 grid gap-4 md:grid-cols-3">
        {capabilities.map(({ title, description, icon: Icon }, index) => (
          <li key={title}>
            <Reveal delay={index * 0.08} className="h-full">
              <Card className="h-full">
                <span className="inline-flex size-11 items-center justify-center rounded-control bg-accent/10 text-accent">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-semibold">{title}</h3>
                <p className="mt-3 text-muted">{description}</p>
              </Card>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  )
}
