import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { Page } from '@/components/ui/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { snapshot } from '@/content/snapshot'
import { site } from '@/data/site'

const localStory = [
  {
    heading: 'Background',
    body: 'I am a software engineer based in Addis Ababa, Ethiopia. My career began in network and database support, moved into database administration, and now centers on web and application development at Ethiopian Electric Power.',
  },
  {
    heading: 'Education',
    body: 'I hold a BSc in Software Engineering and am pursuing an MSc in Computer Science, specializing in Network and Security, at Addis Ababa University.',
  },
  {
    heading: 'What interests me',
    body: 'I enjoy full-stack development, enterprise systems, and the way databases, networks and security shape how software behaves in production.',
  },
  {
    heading: 'How I work',
    body: 'I prefer simple, maintainable solutions over clever ones, and I treat security and reliability as design decisions from the start rather than afterthoughts.',
  },
  {
heading: 'Where I am heading',
body: 'I am building my career as a Full-Stack Software Engineer and Cybersecurity Engineer, focused on designing and developing secure, scalable, and intelligent software solutions. My interests include enterprise application development, artificial intelligence, information security, and protecting critical infrastructure, particularly power and energy systems.'
},
]

//const story = snapshot?.profile.about.length ? snapshot.profile.about : localStory
const story = localStory

const glance = [
  { label: 'Role', value: site.title },
  { label: 'Location', value: site.location },
  { label: 'Education', value: 'MSc Computer Science (Network and Security), in progress' },
  { label: 'Focus', value: 'Enterprise applications, web platforms, security research' },
]

export default function AboutPage() {
  return (
    <Page
      title="About"
      description="About Amare Ushule Anja: a software engineer in Addis Ababa with a background in databases and networks and postgraduate research in network and security."
      path="/about"
    >
      <PageHeader
        eyebrow="About"
        title="Engineering with a foundation in data and networks"
        description="A short introduction to my background, education and direction."
      />

      <Container className="grid gap-12 py-16 md:py-24 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-10">
          {story.map((block) => (
            <section key={block.heading}>
              <h2 className="text-2xl font-semibold">{block.heading}</h2>
              <p className="mt-3 max-w-2xl text-lg text-muted">{block.body}</p>
            </section>
          ))}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button to="/experience">View experience</Button>
            <Button to="/education" variant="secondary">
              Education and credentials
            </Button>
          </div>
        </div>

        <aside aria-label="At a glance" className="lg:sticky lg:top-24 lg:self-start">
          <Card>
            <h2 className="font-mono text-xs tracking-widest text-accent uppercase">At a glance</h2>
            <dl className="mt-5 space-y-5">
              {glance.map((item) => (
                <div key={item.label}>
                  <dt className="text-sm text-muted">{item.label}</dt>
                  <dd className="mt-0.5 font-medium">{item.value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </aside>
      </Container>
    </Page>
  )
}
