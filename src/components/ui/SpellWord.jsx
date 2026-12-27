import { useEffect, useState } from 'react'
import { lessMotion } from '../../lib/scroll.js'
import useSeen from '../../hooks/useSeen.js'

// Aik lafz ki spellings: nazar aane par ek dafa badalti hain, aakhri par ruk jati hain
export default function SpellWord({ spellings, className = '' }) {
  const [ref, seen] = useSeen(0.8)
  const end = spellings.length - 1
  const [at, setAt] = useState(() => (lessMotion() ? end : 0))
  useEffect(() => {
    if (!seen || at === end) return
    const timer = setTimeout(() => setAt(at + 1), at ? 480 : 650)
    return () => clearTimeout(timer)
  }, [seen, at, end])
  return (
    <span ref={ref} lang="ur-Latn" className={`spell ${className}`}>
      <span className="sr-only">{spellings[end]}</span>
      {spellings.map((s, i) => <span key={s} aria-hidden="true" data-on={i === at || undefined}>{s}</span>)}
    </span>
  )
}
