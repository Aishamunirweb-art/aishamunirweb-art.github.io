import { useEffect, useRef, useState } from 'react'
import { allProjects } from '../../data/content.js'
import { onProject, openProject } from '../../lib/popup.js'
import { clamp, lessMotion } from '../../lib/scroll.js'
import { shotSrc } from '../../lib/shots.js'

const thumb = (file) => `${import.meta.env.BASE_URL}fly/${file}.webp`
// Teen bare projects. Card par sirf naam, aik line aur tasveer; baqi sab "View details" mein.
const stops = allProjects.filter((p) => p.main).map(({ id, name, headline, shots }) => {
  const files = shots.map(([file]) => file)
  return { id, name, line: headline, shot: files[0], rest: files.slice(1) }
})
const GAP = 1300 // do projects ke darmiyan faasla
const ROUND = GAP * stops.length // itna chal kar sab dobara shuru, bina jhatke ke
const TURN = 4200 // har project ka waqt (ms)
const TRAVEL = 700 // us mein se raasta tay karne ka
const at = (i) => i * GAP

// Waqt se camera ki jagah: pehle safar, phir project ke saamne bohat aahista aage
function camera(time) {
  const i = Math.floor(time / TURN)
  const ms = time - i * TURN
  if (ms > TRAVEL) return at(i) - 90 + (120 * (ms - TRAVEL)) / (TURN - TRAVEL)
  const k = ms / TRAVEL
  return at(i) - GAP + 30 + (GAP - 120) * k * k * (3 - 2 * k)
}
// Camera se faasla; jo peeche reh jaye woh door se dobara aata hai
const from = (cam, z) => ((((cam - z + ROUND - 750) % ROUND) + ROUND) % ROUND) - ROUND + 750

// Har project ki baqi tasveerein usi ke aas paas. [taraf, upar neeche, kitna peeche, kitna bahar]
const slots = [[-1, -0.17, -200, 0.4], [1, 0.15, -200, 0.4], [1, -0.3, -520, 0.3], [-1, 0.31, -520, 0.3], [-1, 0.06, -900, 0.9]]
const tiles = stops.flatMap((s, i) => s.rest.map((file, n) => ({ file, of: i, slot: slots[n], n, z: at(i) - slots[n][2] })))

// Projects section ka upar wala hissa: project khud badalte hain
export default function Showcase() {
  const box = useRef(null)
  const jump = useRef(null)
  const [now, setNow] = useState(0) // saamne wala project
  const [stopped, setStopped] = useState(lessMotion) // pause button; reduced motion par khud nahi chalta
  const [held, setHeld] = useState(false) // keyboard focus, ya mouse naam aur buttons par
  const [away, setAway] = useState(true) // section screen se bahar
  const [popup, setPopup] = useState(false)
  const playing = !stopped && !held && !away && !popup
  const run = useRef(false)

  useEffect(() => { run.current = playing }, [playing])
  useEffect(() => onProject(({ id }) => setPopup(Boolean(id))), [])

  useEffect(() => {
    const el = box.current
    const cards = [...el.querySelectorAll('.fly-card')]
    const bits = [...el.querySelectorAll('.fly-tile')]
    const bars = [...el.querySelectorAll('.fly-bar i')]
    let time = TRAVEL
    let before = 0
    let frame = 0
    let last = 0
    let half = []
    let spot = []
    let W = 0
    let H = 0
    const measure = () => {
      W = el.clientWidth
      H = el.querySelector('.fly-space').offsetHeight
      half = bits.map((b) => b.offsetHeight / 2)
      spot = tiles.map(({ of, n, slot: [side, up, back, out] }, i) => {
        const deep = (1000 - back) / 1000 // peeche wali cheez choti nazar aati hai
        const cw = cards[of].offsetWidth / 2
        const ch = cards[of].offsetHeight / 2
        const w = bits[i].offsetWidth / deep
        const h = bits[i].offsetHeight / deep
        // Phone par card poori chaurai leta hai, is liye tasveerein us ke upar aur neeche
        if (cw * 2 > W * 0.7) return [side * W * 0.24 * deep, (n % 2 ? 1 : -1) * (ch + h * 0.24) * deep]
        return [side * (cw + w * out - w * 0.12) * deep, up * H * deep]
      })
    }
    const draw = (cam) => {
      const zs = stops.map((_, i) => from(cam, at(i)))
      cards.forEach((c, i) => {
        const z = zs[i]
        const past = Math.max(0, z - 40)
        const side = i % 2 ? -1 : 1
        const seen = z > 340 ? 0 : clamp((z + 1230) / 420) * (1 - clamp((z - 70) / 270))
        c.style.visibility = seen > 0.01 ? '' : 'hidden'
        c.style.opacity = seen
        c.style.zIndex = Math.round(z + 6000) // qareeb wala upar
        c.style.transform = `perspective(1000px) translate3d(${side * past * 1.5}px, 0, ${Math.min(z, 520)}px) rotateY(${-side * Math.min(18, past * 0.06)}deg)`
      })
      const calm = 0.82 + 0.18 * clamp((Math.min(...zs.map(Math.abs)) - 80) / 500) // project saamne ho to baqi halke
      bits.forEach((b, i) => {
        const t = tiles[i]
        const z = from(cam, t.z)
        const [x, y] = spot[i]
        // Upar neeche ke kinaron aur likhe hue naam ke peeche koi tasveer nahi
        const edge = (Math.abs(y) + half[i]) * (1000 / (1000 - Math.min(z, 700)))
        const seen = z > 700 ? 0 : 0.9 * calm * clamp((z + 1230) / 300) * (1 - clamp((z - 250) / 400)) * (1 - clamp((edge - H / 2 + 6) / 40))
        b.style.visibility = seen > 0.01 ? '' : 'hidden'
        if (seen <= 0.01) return
        b.style.opacity = seen
        b.style.transform = `perspective(1000px) translate3d(${x}px, ${y}px, ${z}px) rotateY(${-t.slot[0] * 16}deg)`
      })
      const next = zs.reduce((best, z, i) => (Math.abs(z) < Math.abs(zs[best]) ? i : best), 0)
      if (next !== last) setNow((last = next))
      bars.forEach((b, i) => { b.style.transform = `scaleX(${i === last ? ((time + TURN - TRAVEL / 2) % TURN) / TURN : 0})` })
    }
    const tick = (stamp) => {
      frame = requestAnimationFrame(tick)
      const step = Math.min(50, stamp - before)
      before = stamp
      const go = jump.current
      if (go) {
        // Number dabane par: aage ki taraf ur kar usi project tak
        go.k = lessMotion() ? 1 : Math.min(1, go.k + step / 800)
        const k = go.k * go.k * (3 - 2 * go.k)
        const start = camera(time)
        go.way ??= (((at(go.to) - 90 - start) % ROUND) + ROUND) % ROUND
        if (go.k === 1) {
          time = go.to * TURN + TRAVEL
          jump.current = null
          draw(camera(time))
        } else draw(start + go.way * k)
      } else if (run.current) {
        time = (time + step) % (TURN * stops.length)
        draw(camera(time))
      }
    }
    const resize = () => { measure(); draw(camera(time)) }
    resize()
    const size = new ResizeObserver(resize)
    size.observe(el)
    // Sirf screen par ho to chalta hai
    const seen = new IntersectionObserver(([e]) => {
      setAway(e.intersectionRatio < 0.35)
      el.classList.toggle('fly-on', e.isIntersecting)
      cancelAnimationFrame(frame)
      if (e.isIntersecting) frame = requestAnimationFrame((t) => { before = t; tick(t) })
    }, { threshold: [0, 0.35] })
    seen.observe(el)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      seen.disconnect()
    }
  }, [])

  // Site mein kahin se bhi in teen projects ka link dabe to wahi project saamne aaye
  useEffect(() => {
    const click = (e) => {
      const id = e.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1)
      const to = stops.findIndex((s) => s.id === id)
      if (to < 0) return
      e.preventDefault()
      jump.current = { to, k: 0 }
      document.getElementById('projects').scrollIntoView()
    }
    addEventListener('click', click)
    return () => removeEventListener('click', click)
  }, [])

  const open = (i) => () => openProject(stops[i].id, box.current.querySelectorAll('.fly-card img')[i])
  const hold = {
    onPointerEnter: (e) => e.pointerType === 'mouse' && setHeld(true),
    onPointerLeave: (e) => e.pointerType === 'mouse' && setHeld(false),
    onFocus: (e) => e.target.matches(':focus-visible') && setHeld(true),
    onBlur: () => setHeld(false),
  }
  return (
    <div ref={box} role="group" aria-label="Featured projects" className="fly">
      <div className="fly-space">
        {tiles.map((t) => (
          <span key={t.file} aria-hidden="true" className="fly-tile">
            <img src={thumb(t.file)} alt="" loading="lazy" decoding="async" />
          </span>
        ))}
        {stops.map((s, i) => (
          <button key={s.shot} type="button" tabIndex={-1} aria-hidden="true" onClick={open(i)} className="fly-card" style={{ pointerEvents: now === i ? 'auto' : 'none' }}>
            <img src={shotSrc(s.shot)} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      <div className="fly-foot">
        <div className="fly-words" {...hold}>
          {stops.map((s, i) => (
            <div key={s.shot} className="fly-line" data-on={now === i || undefined} inert={now !== i}>
              <span aria-hidden="true" className="fly-number">0{i + 1}</span>
              <div>
                <h3 className="h-card">{s.name}</h3>
                <p className="leading-snug text-mute">{s.line}</p>
                <button type="button" onClick={open(i)} aria-label={`View details of ${s.name}`} className="btn mt-2 min-h-11 cursor-pointer rounded-full bg-coral px-5 font-bold text-night hover:bg-white">View details</button>
              </div>
            </div>
          ))}
        </div>
        <div className="fly-tools">
          {stops.map((s, i) => (
            <button key={s.shot} type="button" aria-label={`Show ${s.name}`} aria-current={now === i || undefined} onClick={() => { jump.current = { to: i, k: 0 } }} className="fly-bar"><span><i /></span></button>
          ))}
          {!lessMotion() && <button type="button" aria-label={stopped ? 'Play' : 'Pause'} onClick={() => setStopped(!stopped)} className="btn grid size-11 cursor-pointer place-items-center rounded-full border border-edge bg-raised text-white hover:border-sky">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={stopped ? 'M8 5l11 7-11 7z' : 'M9 5v14M15 5v14'} /></svg>
          </button>}
        </div>
      </div>
    </div>
  )
}
