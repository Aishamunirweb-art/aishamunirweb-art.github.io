import { useEffect, useRef } from 'react'
import { lessMotion } from '../../lib/scroll.js'

// Cheez screen par aate hi ubharti hai aur jate hue narmi se ghayab hoti hai, dono simton mein.
// data-state sirf observer lagata hai: woh na chale to sab kuch hamesha nazar aata rahega.
let observer
function watch(el) {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, boundingClientRect: box } of entries) {
        if (isIntersecting || !box.height) delete target.dataset.state
        else target.dataset.state = box.top > innerHeight / 2 ? 'below' : 'above'
      }
    },
    { rootMargin: '-110px 0px -8% 0px' },
  )
  observer.observe(el)
  return () => observer.unobserve(el)
}

// from: 'left' ya 'right' dein to us taraf se aata hai
export default function Reveal({ as: Tag = 'div', children, className = '', delay = 0, from }) {
  const ref = useRef(null)
  useEffect(() => {
    if (lessMotion() || !('IntersectionObserver' in window)) return
    return watch(ref.current)
  }, [])
  return (
    <Tag ref={ref} className={`reveal ${from ? `from-${from}` : ''} ${className}`} style={delay ? { '--d': `${delay}ms` } : undefined}>
      {children}
    </Tag>
  )
}
