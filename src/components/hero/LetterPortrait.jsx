import { useEffect, useLayoutEffect, useRef } from 'react'
import { words } from '../../data/content.js'
import { lessMotion } from '../../lib/scroll.js'

const SRC = `${import.meta.env.BASE_URL}ayesha-portrait.webp`
const LETTERS = words.flatMap((w) => w.spellings).join('') // Research wale asli Roman Urdu alfaaz
const COLS = 50
const ease = (t) => 1 - (1 - t) ** 3
const clamp = (t) => Math.min(1, Math.max(0, t))

// Photo ke har hisse ki jagah aik huroof, usi rang ka
function makeCells(image) {
  const rows = Math.round(COLS / 1.12)
  const small = Object.assign(document.createElement('canvas'), { width: COLS, height: rows })
  const ctx = small.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, COLS, rows)
  const { data } = ctx.getImageData(0, 0, COLS, rows)
  const cells = []
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < COLS; x++) {
      const i = (y * COLS + x) * 4
      if (data[i + 3] < 130) continue
      const light = (data[i] + data[i + 1] + data[i + 2]) / 765
      const own = clamp((light - 0.1) / 0.25) // kala kapra: neela rang, chehra: apna rang
      const mix = (c, cloth) => Math.round(cloth + (Math.min(255, c * 1.25) - cloth) * own)
      const glow = 0.75 + Math.random() * 0.45
      const angle = Math.random() * 6.283
      const far = 0.5 + Math.random() * 0.8
      cells.push({
        x: (x + 0.5) / COLS, y: (y + 0.5) / rows,
        sx: 0.5 + Math.cos(angle) * far, sy: 0.45 + Math.sin(angle) * far,
        wait: Math.random() * 0.2,
        letter: LETTERS[cells.length % LETTERS.length],
        color: `rgb(${mix(data[i], 74 * glow)},${mix(data[i + 1], 92 * glow)},${mix(data[i + 2], 176 * glow)})`,
      })
    }
  return cells
}

// Huroof ek dafa jurr kar photo bante hain. Us ke baad photo apni jagah rehti hai;
// hover par sirf photo zara bari hoti hai (index.css: .portrait-hit), text aur buttons nahi hilte.
export default function LetterPortrait() {
  const box = useRef(null)
  const photo = useRef(null)
  const canvas = useRef(null)

  // Pehli tasveer se pehle photo chhupayein, taake jhalak na dikhe
  useLayoutEffect(() => {
    if (!lessMotion()) photo.current.style.clipPath = 'inset(0 0 100% 0)'
  }, [])

  useEffect(() => {
    const img = photo.current
    const show = () => { img.style.clipPath = '' }
    if (lessMotion()) return
    const el = canvas.current
    const ctx = el.getContext('2d')
    let cells = []
    let size = 0
    let frame = 0
    let start = 0 // 0: kahani khatam, photo nazar aa rahi hai
    let gone = false

    const font = (c) => { c.font = `600 ${(size / COLS) * 1.28}px Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle' }
    const resize = () => {
      const next = box.current.clientWidth
      if (!next || next === size) return
      size = next
      const scale = Math.min(devicePixelRatio, 2)
      el.width = el.height = Math.round(size * scale)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      font(ctx)
    }

    const story = (now) => {
      const t = (now - start) / 1000
      ctx.clearRect(0, 0, size, size)
      const edge = clamp((t - 0.8) / 0.65) * 1.25 // photo upar se neeche khulti hai
      for (const p of cells) {
        const k = ease(clamp((t - p.wait) / 0.5))
        const left = 1 - clamp((edge - p.y) / 0.2)
        if (k <= 0 || left <= 0) continue
        ctx.globalAlpha = k * left
        ctx.fillStyle = p.color
        ctx.fillText(p.letter, (p.sx + (p.x - p.sx) * k) * size, (p.sy + (p.y - p.sy) * k + (1 - left) * 0.03) * size)
      }
      ctx.globalAlpha = 1
      img.style.clipPath = `inset(0 0 ${Math.max(0, 100 - edge * 100)}% 0)`
      if (t < 1.45) return true // kul waqt 1.45 second
      start = 0
      show()
      ctx.clearRect(0, 0, size, size)
      return false
    }
    const tick = (now) => { frame = start && story(now) ? requestAnimationFrame(tick) : 0 }
    const wake = () => { frame ||= requestAnimationFrame(tick) }

    // Tasveer kisi wajah se na khule to bhi photo zaroor nazar aaye
    const safety = setTimeout(() => { if (!start) show() }, 3000)
    const ready = document.fonts ? Promise.race([document.fonts.load('600 12px Inter'), new Promise((r) => setTimeout(r, 600))]) : null
    Promise.all([img.firstChild.decode(), ready]).then(() => {
      if (gone) return
      resize()
      cells = makeCells(img.firstChild)
      start = performance.now() // sirf aik dafa
      wake()
    }).catch(show)
    const watch = 'ResizeObserver' in window ? new ResizeObserver(() => { resize(); if (!start) ctx.clearRect(0, 0, size, size) }) : null
    watch?.observe(box.current)
    return () => {
      gone = true
      img.style.clipPath = ''
      clearTimeout(safety)
      cancelAnimationFrame(frame)
      watch?.disconnect()
    }
  }, [])

  return (
    <>
      {/* Sirf photo ki shakal jitna hissa (clip-path) */}
      <div aria-hidden="true" className="portrait-hit absolute inset-0" />
      <div ref={box} className="portrait relative aspect-square">
        <img src={SRC} alt="" aria-hidden="true" className="portrait-back absolute inset-0 h-full w-full" />
        <div ref={photo} className="absolute inset-0">
          <img src={SRC} width="800" height="800" alt="Portrait of Ayesha Muneer in a black headscarf and a navy face covering printed with a few lines of code" className="h-full w-full" />
        </div>
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      </div>
    </>
  )
}
