import Icon from '../ui/Icon.jsx'
import { menu } from '../../lib/menu.js'

const link = 'inline-flex min-h-11 items-center text-mute transition-colors hover:text-white'

export default function Footer() {
  return (
    <footer className="mx-auto max-w-[1180px] px-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 pb-6 text-base">
        <div>
          <p className="font-display leading-snug font-semibold">Ayesha Muneer</p>
          <p className="text-base leading-snug text-mute">© 2026 Ayesha Muneer</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 max-md:order-3 max-md:w-full max-sm:grid max-sm:grid-cols-3">
          {menu.map(([label, href]) => (
            <a key={href} href={href} className={link}>{label}</a>
          ))}
        </nav>
        <a href="#top" className={`${link} gap-1.5 font-semibold`}>
          Back to top <Icon name="up" className="size-4" />
        </a>
      </div>
    </footer>
  )
}
