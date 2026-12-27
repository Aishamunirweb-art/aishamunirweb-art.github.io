import { useEffect, useRef } from 'react'
import { clamp, lessMotion, onScroll } from '../../lib/scroll.js'

// Hero: scroll karne par block upar pohanch kar halka hota aur zara chota hota hai.
// Shuru tab hota hai jab block screen ke sab se upar wale hisse mein ho, is liye parhte waqt text saaf rehta hai.
export default function ScrollFade({ children }) {
  const ref = useRef(null)
  useEffect(() => {
    if (lessMotion()) return
    const inner = ref.current.firstElementChild
    const stop = onScroll(() => {
      const start = innerHeight * 0.3
      const p = clamp((start - ref.current.getBoundingClientRect().bottom) / (start - 50))
      inner.style.opacity = p ? 1 - p ** 1.3 : ''
      inner.style.transform = p ? `scale(${1 - p * 0.07})` : ''
    })
    return () => {
      stop()
      inner.removeAttribute('style')
    }
  }, [])
  return (
    <div ref={ref}>
      <div className="origin-left focus-within:!opacity-100">{children}</div>
    </div>
  )
}
