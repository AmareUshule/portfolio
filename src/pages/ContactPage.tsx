import { Mail, MapPin } from 'lucide-react'
import { ContactForm } from '@/components/ContactForm'
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { Page } from '@/components/ui/Page'
import { PageHeader } from '@/components/ui/PageHeader'
import { site } from '@/data/site'
// add above `const channels`
const shortUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

const channels = [
  { label: 'Email', value: site.email, href: `mailto:${site.email}`, Icon: Mail, external: false },
  {
    label: 'LinkedIn',
    value: shortUrl(site.linkedin),
    href: site.linkedin,
    Icon: LinkedinIcon,
    external: true,
  },
  {
    label: 'GitHub',
    value: shortUrl(site.github),
    href: site.github,
    Icon: GithubIcon,
    external: true,
  },
]

export default function ContactPage() {
  return (
    <Page
      title="Contact"
      description="Contact Amare Ushule Anja, software engineer in Addis Ababa, by email, LinkedIn or GitHub."
      path="/contact"
    >
      <PageHeader
        eyebrow="Contact"
        title="Let’s talk"
        description="Send me a message with the form below, or reach me by email or LinkedIn."
      />
      <Container className="py-16 md:py-24">
        <ul className="grid gap-4 md:grid-cols-3">
          {channels.map(({ label, value, href, Icon, external }) => (
            <li key={label}>
              <a
                href={href}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="block h-full rounded-card"
              >
                <Card interactive className="h-full">
                  <span className="inline-flex size-11 items-center justify-center rounded-control bg-accent/10 text-accent">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-5 font-sans text-sm text-muted">{label}</h2>
                  <p className="mt-1 font-medium break-all">{value}</p>
                </Card>
              </a>
            </li>
          ))}
        </ul>

        <section aria-labelledby="contact-form-title" className="mt-16 max-w-2xl">
          <h2 id="contact-form-title" className="text-2xl font-semibold">
            Send a message
          </h2>
          <div className="mt-6">
            <ContactForm />
          </div>
        </section>

        <p className="mt-10 inline-flex items-center gap-2 text-muted">
          <MapPin className="size-4 text-accent" aria-hidden="true" />
          Based in {site.location}
        </p>
      </Container>
    </Page>
  )
}
