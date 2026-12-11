import { Mail } from 'lucide-react'
import { GithubIcon, LinkedinIcon, TikTokIcon  } from '@/components/ui/BrandIcons'
import { site } from '@/data/site'
import { cn } from '@/lib/cn'

const links = [
  { label: 'GitHub', href: site.github, Icon: GithubIcon, external: true },
  { label: 'LinkedIn', href: site.linkedin, Icon: LinkedinIcon, external: true },
  { label: 'Email', href: `mailto:${site.email}`, Icon: Mail, external: false },
  { label: 'TikTok', href: site.tiktok, Icon: TikTokIcon, external: true },
]

export function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={cn('flex items-center gap-2', className)}>
      {links.map(({ label, href, Icon, external }) => (
        <li key={label}>
          <a
            href={href}
            aria-label={label}
            title={label}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="inline-flex size-11 items-center justify-center rounded-control border border-border text-muted transition duration-150 ease-out-soft hover:border-accent hover:text-accent"
          >
            <Icon className="size-5" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  )
}
