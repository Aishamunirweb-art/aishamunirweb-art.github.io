import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { lessMotion } from '../lib/scroll.js'

const WAIT = 2600 // itni der baad khud khul jata hai (ms)

// Link seedha kisi section par ho (jaise #contact) to hero shuru se khula rahe
const toSection = () => /^#(projects|bidstream|goldsmith|schedlang|playground|research|experience|skills|contact)$/.test(location.hash)

// Element ki asli jagah, transform ke asar ke baghair
function place(el, root) {
  let x = 0
  let y = 0
  for (let e = el; e && e !== root; e = e.offsetParent) {
    x += e.offsetLeft
    y += e.offsetTop
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

// Hero darmiyan se shuru hota hai aur sirf aik dafa khulta hai: photo par mouse, pehla scroll,
// tap ya key, warna WAIT ke baad khud. Khulne ke baad wapas band nahi hota.
export default function useHeroOpen() {
  const box = useRef(null)
  const [open, setOpen] = useState(() => lessMotion() || scrollY > 40 || toSection())

  // Naam ko CSS translate se darmiyan mein rakhna; asal layout khuli haalat wala hai
  useLayoutEffect(() => {
    if (open) return
    const wrap = box.current
    const hero = wrap.closest('.hero')
    const [first, last, line] = ['.hero-first', '.hero-last', '.mid-line'].map((s) => wrap.querySelector(s))
    const arrange = () => {
      const wide = matchMedia('(min-width: 720px)').matches
      const area = place(wrap, hero)
      const a = place(first, hero)
      const b = place(last, hero)
      const gap = wide ? a.h * 0.26 : 0
      const across = wide ? a.w + b.w + gap : Math.max(a.w, b.w)
      const k = Math.min(wide ? 1.42 : 1.5, (area.w * (wide ? 0.94 : 1)) / across)
      const nameH = (wide ? a.h : a.h + b.h * 0.92) * k
      const screen = Math.min(hero.offsetHeight, innerHeight)
      const total = nameH + 18 + line.offsetHeight
      const y = Math.max(84, 64 + (screen - 64 - total) / 2) // naam navbar ke neeche na jaye
      const mid = area.x + area.w / 2
      const put = (el, p, x, top) => {
        el.style.setProperty('--dx', `${Math.round(x - p.x)}px`)
        el.style.setProperty('--dy', `${Math.round(top - p.y)}px`)
      }
      if (wide) {
        put(first, a, mid - (across * k) / 2, y)
        put(last, b, mid - (across * k) / 2 + (a.w + gap) * k, y)
      } else {
        put(first, a, mid - (a.w * k) / 2, y)
        put(last, b, mid - (b.w * k) / 2, y + a.h * k * 0.92)
      }
      wrap.style.setProperty('--big', k)
      line.style.top = `${y + nameH + 18 - area.y}px`
    }
    arrange()
    document.fonts?.ready.then(arrange)
    addEventListener('resize', arrange)
    return () => removeEventListener('resize', arrange)
  }, [open])

  useEffect(() => {
    if (open) return
    const go = () => {
      box.current.dataset.moving = '' // transition sirf khulte waqt
      setOpen(true)
    }
    // Ginti tab shuru hoti hai jab page asal mein nazar aa raha ho, warna split chhup kar ho jata hai
    let timer = 0
    const count = () => {
      clearTimeout(timer)
      if (!document.hidden) timer = setTimeout(go, WAIT)
    }
    count()
    document.addEventListener('visibilitychange', count)
    const over = (e) => e.pointerType === 'mouse' && go()
    const photo = box.current.querySelector('.portrait-hit')
    photo.addEventListener('pointerenter', over)
    const events = ['scroll', 'wheel', 'touchmove', 'keydown', 'pointerdown']
    events.forEach((name) => addEventListener(name, go, { passive: true }))
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', count)
      photo.removeEventListener('pointerenter', over)
      events.forEach((name) => removeEventListener(name, go))
    }
  }, [open])

  return { box, open }
}
