import { proof } from '../../data/content.js'

export default function Proof() {
  return (
    <ul aria-label="Highlights" className="hero-proof enter" style={{ '--at': '0.45s' }}>
      {proof.map(({ text, href }) => (
        <li key={text}>
          <a href={href} className="underline decoration-white/30 underline-offset-4 hover:decoration-white">{text}</a>
        </li>
      ))}
    </ul>
  )
}
