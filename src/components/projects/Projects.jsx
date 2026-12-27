import { allProjects } from '../../data/content.js'
import GlowCard from '../ui/GlowCard.jsx'
import { openProject } from '../../lib/popup.js'
import Reveal from '../ui/Reveal.jsx'
import Showcase from './Showcase.jsx'
import { shotSrc } from '../../lib/shots.js'

const open = (project) => (e) => openProject(project.id, e.currentTarget.closest('article').querySelector('img'))

// Phone par app ki tasveerein poori dikhti hain, bari screen par upar ka hissa
function SmallCard({ project }) {
  const { name, kind, text, tech, shots, phone } = project
  return (
    <GlowCard lift className="h-full">
      <article className="relative flex h-full flex-col p-3.5">
        <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-edge bg-raised md:aspect-[16/11]">
          {phone ? (
            <span className="flex h-full justify-center gap-2.5 px-4 pt-4 max-md:gap-3 max-md:p-3">
              {shots.map(([file]) => (
                <img key={file} src={shotSrc(file)} alt="" loading="lazy" className="min-w-0 rounded-t-lg max-md:h-full max-md:w-auto max-md:rounded-md md:max-w-[150px] md:flex-1 md:object-cover md:object-top" />
              ))}
            </span>
          ) : (
            <img src={shotSrc(shots[0][0])} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col px-1.5 pt-4 pb-1">
          <p className="text-base font-semibold text-sky">{kind}</p>
          <h4 className="h-small">{name}</h4>
          <p className="mt-1.5 mb-3 text-base leading-normal text-mute">{text}</p>
          <p className="mt-auto text-base leading-snug">{tech}</p>
          {/* Button ka asar poore card par hai */}
          <button type="button" onClick={open(project)} aria-label={`View details of ${name}`} className="mt-2 min-h-11 cursor-pointer self-start font-bold text-coral underline underline-offset-4 after:absolute after:inset-0 after:rounded-3xl hover:text-white">
            View details
          </button>
        </div>
      </article>
    </GlowCard>
  )
}

export default function Projects() {
  return (
    <section id="projects">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-6"><h2 className="h-section">Projects</h2></div>
      <Showcase />
      <div className="mx-auto max-w-[1180px] px-5 sm:px-6">
        <Reveal><h3 className="h-feature mt-8">Other work</h3></Reveal>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {allProjects.filter((p) => !p.main).map((project, i) => (
            <div key={project.id} id={project.id} className="min-w-0">
              <Reveal className="h-full" delay={i * 60}><SmallCard project={project} /></Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
