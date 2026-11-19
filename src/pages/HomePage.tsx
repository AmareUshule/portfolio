import { Page } from '@/components/ui/Page'
import { site } from '@/data/site'
import { CtaBand } from '@/sections/CtaBand'
import { ExperienceSnapshot } from '@/sections/ExperienceSnapshot'
import { FeaturedProjects } from '@/sections/FeaturedProjects'
import { Hero } from '@/sections/Hero'
import { ResearchFocus } from '@/sections/ResearchFocus'
import { WhatIDo } from '@/sections/WhatIDo'

const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  jobTitle: site.title,
  url: site.url,
  email: `mailto:${site.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Addis Ababa', addressCountry: 'ET' },
  worksFor: { '@type': 'Organization', name: 'Ethiopian Electric Power' },
  sameAs: [site.github, site.linkedin],
}

export default function HomePage() {
  return (
    <Page path="/">
      <script type="application/ld+json">{JSON.stringify(personSchema)}</script>
      <Hero />
      <WhatIDo />
      <FeaturedProjects />
      <ExperienceSnapshot />
      <ResearchFocus />
      <CtaBand />
    </Page>
  )
}
