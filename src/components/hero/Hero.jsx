import { hero, links } from '../../data/content.js'
import Icon from '../ui/Icon.jsx'
import LetterPortrait from './LetterPortrait.jsx'
import Proof from './Proof.jsx'
import ScrollFade from '../ui/ScrollFade.jsx'
import useHeroOpen from '../../hooks/useHeroOpen.js'

const pill = 'inline-flex min-h-12 items-center btn rounded-full font-semibold max-[359px]:px-4 max-[359px]:text-base'
const outline = `${pill} border border-edge bg-panel/80 px-5 hover:border-sky`

// Phone par tarteeb index.css (.hero-*) se badalti hai: pehle bare buttons, phir intro
const contacts = [
  ['GitHub', links.github, 'github'],
  ['Email', `mailto:${links.email}`, 'mail'],
  ['LinkedIn', links.linkedin, 'linkedin'],
]

export default function Hero() {
  const { box, open } = useHeroOpen()
  return (
    <section id="top" className="hero relative overflow-hidden">
      <div className="hero-stage relative mx-auto w-full px-5 sm:px-6">
        <div ref={box} className="hero-box" data-open={open}>
          <div className="hero-grid">
            <h1 className="hero-name">
              <span className="hero-first enter shine">{hero.firstName}</span>{' '}
              <span className="hero-last enter shine" style={{ '--at': '0.08s' }}>{hero.lastName}</span>
            </h1>
            <div className="hero-photo">
              <div aria-hidden="true" className="hero-light" />
              <LetterPortrait />
            </div>
            {/* Shuru ki haalat ki aik line; khulne par yahi baat left mein aati hai */}
            <p aria-hidden="true" className="mid-line hero-headline">{hero.headline}</p>
            <div className="hero-left">
              <div className="hero-headline">
                <ScrollFade><p style={{ '--at': '0.16s' }} className="enter">{hero.headline.split(' ').flatMap((w, i) => [i ? ' ' : '', <span key={w} className="whitespace-nowrap">{w}</span>])}</p></ScrollFade>
              </div>
              <div className="hero-intro">
                <ScrollFade><p style={{ '--at': '0.24s' }} className="enter text-mute">{hero.intro}</p></ScrollFade>
              </div>
            </div>
            <div className="hero-right">
              <div className="hero-main">
                <ScrollFade>
                  <div className="enter-buttons flex flex-wrap gap-3 max-[719px]:justify-center max-[359px]:gap-2">
                    <a href="#projects" className={`${pill} bg-coral px-6 !font-bold text-night hover:bg-white`}>View projects</a>
                    <a href={links.cv} download className={outline}>Download CV</a>
                  </div>
                </ScrollFade>
              </div>
              <div className="hero-links">
                <ScrollFade>
                  <div className="enter-buttons flex flex-wrap gap-3 max-[719px]:justify-center">
                    {/* Desktop par sirf icon; naam tooltip mein aur screen reader ke liye */}
                    {contacts.map(([label, href, icon]) => (
                      <a key={label} href={href} className={`hero-icon ${outline}`}>
                        <Icon name={icon} className="size-[19px] max-[719px]:hidden" />
                        <span className="hero-tip">{label}</span>
                      </a>
                    ))}
                  </div>
                </ScrollFade>
              </div>
              <div className="hero-stats"><ScrollFade><Proof /></ScrollFade></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
