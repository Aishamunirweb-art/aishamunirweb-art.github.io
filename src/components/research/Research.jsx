import { links, research, words } from '../../data/content.js'
import GlowCard from '../ui/GlowCard.jsx'
import ResultsChart from './ResultsChart.jsx'
import Reveal from '../ui/Reveal.jsx'

export default function Research() {
  return (
    <section id="research" className="relative">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-6">
        <Reveal>
          <h2 className="text-lg font-semibold text-coral">Research</h2>
          <h3 className="mt-2 h-feature max-w-[26em]">
            {research.title}
          </h3>
          <dl className="glow mt-6 grid gap-x-6 gap-y-3 rounded-3xl p-5 sm:grid-cols-[auto_1fr] sm:p-7">
            {research.summary.map(([label, text]) => (
              <div key={label} className="sm:contents">
                <dt className="font-semibold text-sky">{label}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <Reveal>
          <p className="pt-6 text-mute">One Urdu word, many Roman Urdu spellings. A model has to understand them all.</p>
        </Reveal>
          <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {words.map((w, i) => (
              <Reveal as="li" key={w.english} delay={i * 60} className="glow rounded-2xl px-3 pb-4 text-center">
                <span lang="ur" dir="rtl" className="block font-urdu text-[30px] leading-[2.35]">{w.urdu}</span>
                <span className="block text-base leading-snug font-semibold text-sky">{w.spellings.join(', ')}</span>
                <span className="block text-base leading-snug text-mute">“{w.english}”</span>
              </Reveal>
            ))}
          </ul>
        <div className="mt-10 grid items-stretch gap-5 lg:grid-cols-[1.25fr_1fr]">
          <Reveal>
            <GlowCard className="h-full p-5 sm:p-8">
              <ResultsChart />
            </GlowCard>
          </Reveal>
          <div className="flex flex-col gap-4">
            {research.points.map((p, i) => (
              <Reveal key={p.heading} delay={i * 80} className="grow">
                <GlowCard className="h-full p-5 sm:p-6">
                  <h4 className="h-small">{p.heading}</h4>
                  <p className="mt-1.5 text-mute">{p.text}</p>
                </GlowCard>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal className="mt-8">
        <a href={links.research} className=" inline-flex min-h-12 items-center btn rounded-full bg-white px-6 font-bold text-night hover:bg-coral">
          See the code and data
        </a>
        </Reveal>
      </div>
    </section>
  )
}
