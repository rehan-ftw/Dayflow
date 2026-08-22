import { Link } from 'react-router-dom'

export function Brand({ to = '/', compact = false }) {
  return (
    <Link className={`brand ${compact ? 'brand--compact' : ''}`} to={to} aria-label="Dayflow home">
      <span className="brand-mark" aria-hidden="true">D</span>
      <span>DAYFLOW</span>
    </Link>
  )
}
