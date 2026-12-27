import { useEffect, useRef, useState } from 'react'
import Icon from '../ui/Icon.jsx'
import { menu, sections } from '../../lib/menu.js'
import { clamp, onScroll } from '../../lib/scroll.js'

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('#top')
  const [line, setLine] = useState({ x: 0, w: 0 })
  const [open, setOpen] = useState(false) // phone ka menu
  const bar = useRef(null)
  const nav = useRef(null)
  const header = useRef(null)
  const button = useRef(null)
  const chosen = useRef(null) // click kiya hua link, jab tak user khud scroll na kare

  useEffect(() => {
    const stop = onScroll(() => {
      const end = document.documentElement.scrollHeight - innerHeight
      bar.current.style.transform = `scaleX(${end > 0 ? clamp(scrollY / end) : 0})`
      setScrolled(scrollY > 8)
      if (chosen.current) return setActive(chosen.current)
      const mark = Math.min(innerHeight * 0.4, 224)
      let current = '#top'
      for (const [id, href] of sections) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= mark) current = href
      }
      setActive(end > 0 && scrollY >= end - 4 ? '#contact' : current)
    })
    const free = () => {
      chosen.current = null
    }
    const events = ['wheel', 'touchmove', 'keydown', 'pointerdown']
    events.forEach((name) => addEventListener(name, free, { passive: true }))
    return () => {
      stop()
      events.forEach((name) => removeEventListener(name, free))
    }
  }, [])

  // Page mein kahin se bhi section link dabe (navbar, footer, buttons), highlight seedha wahin jaye
  useEffect(() => {
    const click = (e) => {
      const href = e.target.closest?.('a[href^="#"]')?.getAttribute('href')
      if (!href || !menu.some(([, to]) => to === href)) return
      chosen.current = href
      setActive(href)
    }
    addEventListener('click', click)
    return () => removeEventListener('click', click)
  }, [])

  // Coral line: active link ke neeche khisakti hai
  useEffect(() => {
    const place = () => {
      const link = nav.current?.querySelector('[aria-current]')
      if (link?.offsetWidth) setLine({ x: link.offsetLeft, w: link.offsetWidth })
    }
    place()
    document.fonts?.ready.then(place)
    addEventListener('resize', place)
    return () => removeEventListener('resize', place)
  }, [active])

  useEffect(() => {
    if (!open) return
    const outside = (e) => !header.current.contains(e.target) && setOpen(false)
    const escape = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current.focus()
    }
    addEventListener('pointerdown', outside)
    addEventListener('keydown', escape)
    return () => {
      removeEventListener('pointerdown', outside)
      removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <header ref={header} className="fixed inset-x-0 top-0 z-20">
      <div
        aria-hidden="true"
        className={`absolute inset-0 border-b border-edge/70 bg-night/80 backdrop-blur-md transition-opacity duration-300 ${scrolled || open ? 'opacity-100' : 'opacity-0'}`}
      />
      <span ref={bar} aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-linear-to-r from-sky via-violet to-coral" />
      <div className="relative mx-auto flex h-[60px] max-w-[1180px] items-center justify-between gap-x-6 px-5 sm:px-6 md:h-16">
        <a href="#top" className="py-1.5 font-display text-[17px] font-semibold">Ayesha Muneer</a>
        <nav ref={nav} aria-label="Main" className="relative flex gap-x-6 max-md:hidden lg:gap-x-7">
          {menu.map(([label, href]) => (
            <a
              key={href}
              href={href}
              aria-current={active === href ? 'true' : undefined}
              className={`py-2 transition-colors hover:text-white ${active === href ? 'text-white' : 'text-mute'}`}
            >
              {label}
            </a>
          ))}
          <span
            aria-hidden="true"
            className="nav-line absolute bottom-0.5 left-0 h-0.5 w-[100px] origin-left bg-coral"
            style={{ transform: `translateX(${line.x}px) scaleX(${line.w / 100})` }}
          />
        </nav>
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls="phone-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
          className="btn -mr-2 grid size-11 cursor-pointer place-items-center rounded-full border border-edge bg-panel md:hidden"
        >
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
      <nav id="phone-menu" aria-label="Main" className={`phone-menu relative mx-3 rounded-2xl border border-edge bg-night p-2 md:hidden ${open ? 'phone-menu-open' : ''}`}>
        {menu.map(([label, href]) => (
          <a
            key={href}
            href={href}
            aria-current={active === href ? 'true' : undefined}
            onClick={() => setOpen(false)}
            className={`flex min-h-12 items-center gap-3 rounded-xl px-4 font-medium ${active === href ? 'bg-raised text-white' : 'text-mute'}`}
          >
            <span aria-hidden="true" className={`h-5 w-[3px] rounded-full ${active === href ? 'bg-coral' : 'bg-transparent'}`} />
            {label}
          </a>
        ))}
      </nav>
    </header>
  )
}
