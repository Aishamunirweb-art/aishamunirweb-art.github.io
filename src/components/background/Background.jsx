import { education } from '../../data/content.js'
import GlowCard from '../ui/GlowCard.jsx'
import Reveal from '../ui/Reveal.jsx'
import Skills from './Skills.jsx'
import Timeline from './Timeline.jsx'

const heading = 'h-section'

export default function Background() {
  return (
    <section id="background" className="mx-auto max-w-[1180px] px-5 sm:px-6">
      <div id="experience" className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
        <Reveal>
          <GlowCard className="h-full p-6 sm:p-8">
            <h2 className={heading}>Education</h2>
            <h3 className="mt-5 h-small">{education.degree}</h3>
            <p className="mt-1 text-mute">{education.place}</p>
            <p className="text-mute">{education.details}</p>
          </GlowCard>
        </Reveal>
        <Reveal delay={80}>
          <GlowCard className="h-full p-6 sm:p-8">
            <h2 className={heading}>Experience</h2>
            <Timeline />
          </GlowCard>
        </Reveal>
      </div>
      <div id="skills" className="mt-5">
      <Reveal>
        <GlowCard className="p-6 sm:p-8">
          <h2 className={heading}>Skills</h2>
          <Skills />
        </GlowCard>
      </Reveal>
      </div>
    </section>
  )
}
