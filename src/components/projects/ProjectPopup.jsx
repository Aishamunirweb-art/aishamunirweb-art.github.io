import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { allProjects } from '../../data/content.js'
import { BidDemo, WeightDemo } from './Demos.jsx'
import Icon from '../ui/Icon.jsx'
import { closedProject, onProject } from '../../lib/popup.js'
import { lessMotion } from '../../lib/scroll.js'
import { shotSrc } from '../../lib/shots.js'

const round = 'btn grid size-11 cursor-pointer place-items-center rounded-full border border-edge bg-raised hover:border-sky'
const demos = { bidstream: BidDemo, goldsmith: WeightDemo }
const tryIt = 'btn mt-2.5 min-h-12 cursor-pointer rounded-full border border-edge bg-raised px-5 font-semibold hover:border-sky'
const MOVE = { duration: 350, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' }

const onScreen = (img) => {
  if (!img?.isConnected) return null
  const box = img.getBoundingClientRect()
  return box.width && box.bottom > 0 && box.top < innerHeight ? box : null
}
// Phone ki tasveer dabbe mein jitni jagah asal mein leti hai
function drawnBox(img, tall) {
  const box = img.getBoundingClientRect()
  if (!tall || !img.naturalWidth) return box
  const k = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight)
  const width = img.naturalWidth * k
  const height = img.naturalHeight * k
  return { width, height, left: box.left + (box.width - width) / 2, top: box.top + (box.height - height) / 2 }
}
// Tasveer ki aik naqal, jo card aur popup ke darmiyan safar karti hai
function fly(parent, src, from, to, onDone) {
  const ghost = new Image()
  ghost.src = src
  ghost.alt = ''
  ghost.style.cssText = `position:fixed;left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px;object-fit:cover;object-position:left top;border-radius:14px;transform-origin:0 0;pointer-events:none;z-index:2`
  parent.append(ghost)
  const small = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`
  const move = ghost.animate([{ transform: small }, { transform: 'none' }], MOVE)
  const end = () => {
    ghost.remove()
    onDone?.()
  }
  move.onfinish = end
  move.oncancel = end
  return { move, ghost, end }
}

export default function ProjectPopup() {
  const [id, setId] = useState(null)
  const [index, setIndex] = useState(0)
  const [demo, setDemo] = useState(false)
  const dialog = useRef(null)
  const panel = useRef(null)
  const stage = useRef(null)
  const source = useRef(null) // card ya reel ki woh tasveer jahan se popup khula
  const flight = useRef(null)
  const closing = useRef(false)
  const project = allProjects.find((p) => p.id === id)

  useEffect(
    () =>
      onProject((e) => {
        if (!e.id) return
        source.current = e.image
        setIndex(0)
        setDemo(false)
        setId(e.id)
      }),
    [],
  )

  useLayoutEffect(() => {
    const el = dialog.current
    if (!id || el.open) return
    closing.current = false
    const from = onScreen(source.current)
    el.showModal()
    el.querySelector('button')?.focus({ preventScroll: true })
    panel.current.scrollTop = 0
    if (!from || lessMotion()) return
    const img = stage.current
    const src = source.current.currentSrc || source.current.src
    const wait = img.complete ? Promise.resolve() : img.decode().catch(() => {})
    let live = true
    img.style.visibility = 'hidden'
    // Tasveer card mein pehle se load hai, is liye yeh foran hota hai
    Promise.race([wait, new Promise((r) => setTimeout(r, 120))]).then(() => {
      if (!live || closing.current) return (img.style.visibility = '')
      flight.current = fly(el, src, from, drawnBox(img, allProjects.find((p) => p.id === id).phone), () => {
        flight.current = null
        img.style.visibility = ''
      })
    })
    return () => {
      live = false
      img.style.visibility = ''
    }
  }, [id])

  const finish = () => {
    dialog.current.classList.remove('popup-closing')
    // Band hone par focus wapas card par jata hai; page apni jagah se na hile
    const y = scrollY
    if (dialog.current.open) dialog.current.close()
    if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: 'instant' })
    closing.current = false
    setId(null)
    closedProject()
  }
  const close = () => {
    if (closing.current || !dialog.current.open) return
    closing.current = true
    flight.current?.move.cancel()
    if (lessMotion()) return finish()
    const to = onScreen(source.current)
    const box = drawnBox(stage.current, project.phone)
    dialog.current.classList.add('popup-closing')
    if (to) {
      const { move } = fly(dialog.current, stage.current.currentSrc, to, box)
      move.playbackRate = -1 // wapas card ki taraf
      stage.current.style.visibility = 'hidden'
    }
    setTimeout(finish, to ? 330 : 240)
  }

  const Demo = demos[id]
  const toPlayground = () => {
    close()
    setTimeout(() => document.getElementById('playground').scrollIntoView(), 400)
  }

  const count = project?.shots.length ?? 0
  const step = (by) => setIndex((i) => (i + by + count) % count)
  const keys = (e) => {
    if (e.key === 'ArrowRight') step(1)
    if (e.key === 'ArrowLeft') step(-1)
  }
  // Popup khula ho to peeche wala page scroll na ho
  useEffect(() => {
    const el = dialog.current
    const wheel = (e) => {
      const box = panel.current
      if (!box?.contains(e.target) || box.scrollHeight <= box.clientHeight) e.preventDefault()
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [])

  const touch = useRef(null)
  const swipe = (e) => {
    if (touch.current === null) return
    const moved = e.changedTouches[0].clientX - touch.current
    touch.current = null
    if (Math.abs(moved) > 40) step(moved < 0 ? 1 : -1)
  }

  return (
    <dialog
      ref={dialog}
      className="popup"
      aria-label={project ? `${project.name} details` : 'Project details'}
      onKeyDown={keys}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => e.target === dialog.current && close()}
    >
      {project && (
        <div ref={panel} className="popup-panel max-h-full w-full max-w-[1120px] overflow-y-auto rounded-3xl border border-edge bg-panel p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-base leading-snug font-semibold text-sky">{project.kind}</p>
              <h2 className="h-card">{project.name}</h2>
            </div>
            <button type="button" onClick={close} aria-label="Close project details" className={`${round} shrink-0`}>
              <Icon name="close" />
            </button>
          </div>
          <div className="mt-4 grid gap-6 lg:grid-cols-[1.75fr_1fr] lg:gap-8">
            {demo && <div className="min-w-0"><Demo /></div>}
            <div className={`min-w-0 ${demo ? 'hidden' : ''}`}>
              <div
                className={`relative overflow-hidden rounded-2xl border border-edge bg-night ${project.phone ? 'aspect-[4/5] sm:aspect-[16/10]' : 'aspect-[16/10]'}`}
                onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
                onTouchEnd={swipe}
              >
                {project.shots.map(([file, caption], i) => (
                  <img
                    key={file}
                    ref={i === index ? stage : undefined}
                    src={shotSrc(file)}
                    alt={i === index ? `${project.name}: ${caption}` : ''}
                    draggable="false"
                    className={`shot absolute inset-0 h-full w-full object-contain ${i === index ? 'opacity-100' : 'opacity-0'}`}
                  />
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p aria-live="polite" className="text-base leading-snug text-mute">{project.shots[index][1]} ({index + 1} of {count})</p>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => step(-1)} aria-label="Previous screenshot" className={round}><Icon name="right" className="size-5 rotate-180" /></button>
                  <button type="button" onClick={() => step(1)} aria-label="Next screenshot" className={round}><Icon name="right" /></button>
                </div>
              </div>
            </div>
            <div>
              <p className="text-mute">{project.text}</p>
              {(project.problem ?? project.card?.problem) && (
                <>
                  <h3 className="h-small mt-5">Problem</h3>
                  <p className="mt-1.5 text-mute">{project.problem ?? project.card.problem}</p>
                </>
              )}
              {(project.role ?? project.card?.role) && (
                <>
                  <h3 className="h-small mt-5">My role</h3>
                  <p className="mt-1.5 text-mute">{project.role ?? project.card.role}</p>
                </>
              )}
              {project.card && (
                <>
                  <h3 className="h-small mt-5">Result</h3>
                  <p className="mt-1.5 text-mute">{project.card.result}</p>
                </>
              )}
              <h3 className="h-small mt-5">Tech</h3>
              <ul className="mt-2.5 flex flex-wrap gap-2 text-base leading-tight">
                {project.tech.split(', ').map((t) => <li key={t} className="rounded-full border border-edge px-3 py-1.5">{t}</li>)}
              </ul>
              {Demo && <button type="button" onClick={() => setDemo(!demo)} className={`${tryIt} mt-5`}>{demo ? 'Back to screenshots' : 'Try a small demo'}</button>}
              {id === 'schedlang' && <button type="button" onClick={toPlayground} className={`${tryIt} mt-5`}>Try the live playground</button>}
              {(project.live || project.link) && (
                <>
                  <h3 className="h-small mt-5">Links</h3>
                  <div className="mt-2.5 flex flex-wrap gap-3">
                    {project.live && <a href={project.live} className="btn inline-flex min-h-12 items-center rounded-full bg-coral px-5 font-bold text-night hover:bg-white">{project.liveLabel ?? 'Open live site'}</a>}
                    {project.link && <a href={project.link} className="btn inline-flex min-h-12 items-center gap-2 rounded-full border border-edge bg-raised px-5 font-semibold hover:border-sky"><Icon name="github" className="size-[18px]" />Code on GitHub</a>}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}
