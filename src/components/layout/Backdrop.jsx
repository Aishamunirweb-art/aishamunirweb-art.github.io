import { useEffect, useRef } from 'react'

// Page ke peeche ka rang, aur mouse ke saath chalne wali roshni.
// Loop sirf tab chalta hai jab mouse hile. Touch par aur reduced motion mein nahi chalta.
export default function Backdrop() {
  const glow = useRef(null)

  useEffect(() => {
    const allowed = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const at = { x: 0, y: 0 }
    const to = { x: 0, y: 0 }
    let frame = 0
    let started = false

    const step = () => {
      at.x += (to.x - at.x) * 0.14
      at.y += (to.y - at.y) * 0.14
      glow.current.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`
      const settled = Math.abs(to.x - at.x) + Math.abs(to.y - at.y) < 0.5
      frame = settled ? 0 : requestAnimationFrame(step)
    }
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      const card = e.target.closest?.('.glow')
      if (card) {
        const box = card.getBoundingClientRect()
        card.style.setProperty('--x', `${e.clientX - box.left}px`)
        card.style.setProperty('--y', `${e.clientY - box.top}px`)
      }
      if (!allowed.matches) return
      to.x = e.clientX
      to.y = e.clientY
      if (!started) {
        started = true
        Object.assign(at, to)
      }
      glow.current.style.opacity = 1
      if (!frame) frame = requestAnimationFrame(step)
    }
    const leave = () => {
      if (glow.current) glow.current.style.opacity = 0
    }

    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div className="backdrop" aria-hidden="true">
      <div className="aurora" />
      <div ref={glow} className="cursor-glow" />
    </div>
  )
}
