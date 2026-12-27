import { useLayoutEffect, useRef, useState } from 'react'
import { lessMotion } from '../lib/scroll.js'

// Batata hai ke cheez screen par aa chuki hai ya nahi (sirf ek dafa).
// Shuru mein sab kuch nazar aata hai. Chhupaya sirf tab jata hai jab animation
// chal sakti ho aur cheez abhi screen se neeche ho, is liye text kabhi gayab nahi rehta.
export default function useSeen(amount = 0.12) {
  const ref = useRef(null)
  const [waiting, setWaiting] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (lessMotion() || !('IntersectionObserver' in window)) return
    if (el.getBoundingClientRect().top <= window.innerHeight * 0.92) return
    setWaiting(true)
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setWaiting(false)
        observer.disconnect()
      },
      { threshold: amount },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      setWaiting(false)
    }
  }, [amount])

  return [ref, !waiting]
}
