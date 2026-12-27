import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { moreProjects, projects, research, skills, skillUse } from '../../data/content.js'
import Icon from '../ui/Icon.jsx'
import { shotSrc } from '../../lib/shots.js'

// Site ke apne text ka pehla jumla
const firstLine = (text) => text.split(/(?<=\.)\s/)[0]
const info = (p) => ({ name: p.name, type: p.kind.split(',')[0], shot: p.shots[0][0], line: firstLine(p.text), tech: p.tech.split(', ') })
const place = {
  research: {
    name: 'Roman Urdu Sentiment Analysis',
    type: 'Research',
    line: research.line,
    tech: Object.keys(skillUse).filter((s) => skillUse[s].includes('research')),
  },
}
for (const [id, p] of Object.entries(projects)) place[id] = info(p)
for (const p of moreProjects) place[p.id] = info(p)

const groups = skills.map((s) => ({ ...s, items: s.items.split(', ') }))
const all = groups.flatMap((g) => g.items)
const usesOf = (skill) => skillUse[skill] ?? []
// Har bare card ki aik skill (naam lamba ho to wohi). Desktop par in ke chhupe hue panel
// column ki oonchai tay karte hain, taake skill badalne par neeche ka page na hile.
const tallest = [...all.filter((s) => usesOf(s).length === 1).reduce((m, s) => m.set(usesOf(s)[0], s.length > (m.get(usesOf(s)[0])?.length ?? 0) ? s : m.get(usesOf(s)[0])), new Map()).values()]

function Preview({ shot }) {
  if (shot) return <img src={shotSrc(shot)} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
  // Research ka screenshot nahi: us ke apne chart ki choti shakal
  return (
    <svg viewBox="0 0 96 64" aria-hidden="true" className="h-full w-full" fill="none" strokeWidth="3" strokeLinecap="round">
      <path d="M22 32 74 40" stroke="#8fb4ff" />
      <path d="M22 14 74 46" stroke="#ff8a6b" />
      <g stroke="none"><circle cx="22" cy="32" r="4.5" fill="#8fb4ff" /><circle cx="74" cy="40" r="4.5" fill="#8fb4ff" /><circle cx="22" cy="14" r="4.5" fill="#ff8a6b" /><circle cx="74" cy="46" r="4.5" fill="#ff8a6b" /></g>
    </svg>
  )
}

// Sirf aik project ho to bara card
function ProjectCard({ id, blank }) {
  const { name, type, shot, line, tech } = place[id]
  return (
    <div className="relative overflow-hidden rounded-2xl border border-edge bg-raised/70 transition-colors hover:border-sky">
      <div className="aspect-[2/1] border-b border-edge bg-night sm:aspect-[3/1] lg:aspect-[12/5]">{!blank && <Preview shot={shot} />}</div>
      <div className="p-4">
        <p className="font-display text-[17px] leading-snug font-semibold">{name}</p>
        <p className="text-base leading-snug font-semibold text-sky">{type}</p>
        <p className="mt-2 text-base leading-normal text-mute">{line}</p>
        <ul aria-label="Tech" className="mt-3 flex flex-wrap gap-1.5 text-base leading-tight">
          {tech.map((t) => <li key={t} className="rounded-full border border-edge px-2.5 py-1">{t}</li>)}
        </ul>
        {/* Link ka asar poore card par hai */}
        <a href={`#${id}`} className="mt-1.5 inline-flex min-h-11 items-center gap-1.5 font-bold text-coral after:absolute after:inset-0 after:rounded-2xl hover:text-white">
          {id === 'research' ? 'View research' : 'View project'}
          <Icon name="right" className="size-[18px]" />
        </a>
      </div>
    </div>
  )
}

function ProjectRow({ id, order }) {
  const { name, type, shot } = place[id]
  return (
    <li className="used-in h-[104px] max-[359px]:h-[130px]" style={{ animationDelay: `${order * 60}ms` }}>
      <a href={`#${id}`} className="btn flex h-full items-center gap-2.5 rounded-2xl border border-edge bg-raised/70 p-2.5 sm:gap-3.5 hover:border-sky">
        <span className="grid h-full w-[60px] shrink-0 max-[359px]:w-[48px] sm:w-[128px] lg:w-[84px] xl:w-[128px] place-items-center overflow-hidden rounded-xl bg-night">
          <Preview shot={shot} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 max-[359px]:line-clamp-3 font-display text-base leading-snug font-semibold">{name}</span>
          <span className="mt-0.5 line-clamp-2 text-base leading-snug text-mute">{type}</span>
        </span>
        <Icon name="right" className="mr-1.5 size-[18px] text-mute max-sm:hidden" />
      </a>
    </li>
  )
}

function UsedIn({ skill, blank, className = '' }) {
  const uses = usesOf(skill)
  return (
    <div className={`min-w-0 rounded-2xl border border-coral/35 bg-night/45 p-4 max-[359px]:p-3 sm:p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-base leading-snug font-semibold text-sky">
          Used in
          <span key={skill} className="used-in h-card block text-white" style={{ fontSize: skill.length > 18 ? '18px' : undefined }}>{skill}</span>
        </p>
        <p className="shrink-0 rounded-full border border-coral/50 bg-coral/12 px-3 py-1 text-base leading-snug font-semibold">
          {uses.length} {uses.length === 1 ? 'project' : 'projects'}
        </p>
      </div>
      <div key={skill} className="mt-3">
        {uses.length === 0 && <p className="used-in text-mute">No linked project yet.</p>}
        {uses.length === 1 && <div className="used-in"><ProjectCard id={uses[0]} blank={blank} /></div>}
        {uses.length > 1 && <ul className="flex flex-col gap-2.5">{uses.map((id, i) => <ProjectRow key={id} id={id} order={i} />)}</ul>}
      </div>
    </div>
  )
}

export default function Skills() {
  const [skill, setSkill] = useState('React')
  const root = useRef(null)
  const timer = useRef(0)
  const anchor = useRef(null) // phone par: dabai gayi skill apni jagah se na hile
  useEffect(() => () => clearTimeout(timer.current), [])

  const pick = (next, el) => {
    clearTimeout(timer.current)
    if (next === skill) return
    if (el) anchor.current = { el, top: el.getBoundingClientRect().top }
    setSkill(next)
  }
  useLayoutEffect(() => {
    if (!anchor.current) return
    const { el, top } = anchor.current
    anchor.current = null
    const moved = el.getBoundingClientRect().top - top
    if (Math.abs(moved) > 1) scrollBy({ top: moved, behavior: 'instant' })
  }, [skill])

  const keys = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    let to = step && (all.indexOf(skill) + step + all.length) % all.length
    if (e.key === 'Home') to = 0
    if (e.key === 'End') to = all.length - 1
    if (to === undefined) return
    e.preventDefault()
    const el = root.current.querySelectorAll('[role="radio"]')[to]
    pick(all[to], el)
    el.focus()
  }

  return (
    <>
      <p className="mt-1.5 text-mute">Hover or tap a skill to see where I used it.</p>
      <div className="mt-5 grid grid-cols-1 gap-x-8 [overflow-anchor:none] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div ref={root} role="radiogroup" aria-label="Skills" onKeyDown={keys} className="flex min-w-0 flex-col gap-5 lg:justify-between">
          {groups.map(({ group, icon, items }) => (
            <div key={group}>
              <h3 className="flex items-center gap-2 font-semibold text-sky">
                <Icon name={icon} className="size-[18px]" />
                {group}
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2 text-base leading-tight">
                {items.map((item) => (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={skill === item}
                    tabIndex={skill === item ? 0 : -1}
                    onClick={(e) => pick(item, e.currentTarget)}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== 'mouse') return
                      const el = e.currentTarget
                      clearTimeout(timer.current)
                      // Zara thehrein: panel ki taraf jate hue raste ki skills na chun li jayein
                      timer.current = setTimeout(() => pick(item, el), 110)
                    }}
                    onPointerLeave={() => clearTimeout(timer.current)}
                    className={`btn min-h-11 cursor-pointer rounded-full border px-4 font-medium ${skill === item ? 'border-coral bg-coral text-night' : 'border-edge hover:border-sky'}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
              {items.includes(skill) && <UsedIn skill={skill} className="mt-4 lg:hidden" />}
            </div>
          ))}
        </div>
        <div className="grid items-start max-lg:hidden">
          {tallest.map((s) => (
            <div key={s} inert aria-hidden="true" className="pointer-events-none invisible col-start-1 row-start-1 min-w-0"><UsedIn skill={s} blank /></div>
          ))}
          <UsedIn skill={skill} className="sticky top-[88px] col-start-1 row-start-1" />
        </div>
      </div>
      <p role="status" className="sr-only">
        {skill}: {usesOf(skill).length ? usesOf(skill).map((id) => place[id].name).join(', ') : 'No linked project yet.'}
      </p>
    </>
  )
}
