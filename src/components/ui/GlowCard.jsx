// Mouse ki roshni index.css (.glow) aur Backdrop.jsx mil kar banate hain
export default function GlowCard({ children, className = '', lift = false }) {
  return <div className={`glow rounded-3xl ${lift ? 'lift' : ''} ${className}`}>{children}</div>
}
