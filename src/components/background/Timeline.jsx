import { useEffect, useRef } from 'react'
import { experience } from '../../data/content.js'
import { clamp, lessMotion, onScroll } from '../../lib/scroll.js'

// Experience: scroll ke saath line upar se neeche bharti hai. JavaScript na chale to line bhari hui rehti hai.
export default function Timeline() {
  const ref = useRef(null)
  const fill = useRef(null)
  useEffect(() => {
    if (lessMotion()) return
    const items = [...ref.current.querySelectorAll('li')]
    return onScroll(() => {
      const box = ref.current.getBoundingClientRect()
      const p = clamp((innerHeight * 0.75 - box.top) / box.height)
      fill.current.style.transform = `scaleY(${p})`
      items.forEach((li) => li.classList.toggle('dot-off', li.offsetTop + 8 > p * box.height))
    })
  }, [])
  return (
    <div ref={ref} className="relative mt-5">
      <span aria-hidden="true" className="absolute top-2 bottom-1 left-[6px] w-0.5 rounded-full bg-edge" />
      <span ref={fill} aria-hidden="true" className="absolute top-2 bottom-1 left-[6px] w-0.5 origin-top rounded-full bg-linear-to-b from-sky via-violet to-coral" />
      <ol className="flex flex-col gap-5">
        {experience.map((e) => (
          <li key={e.role} className="timeline-item relative pl-8">
            <h3 className="h-small">{e.role}</h3>
            <p className="mt-1 text-mute">{e.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
