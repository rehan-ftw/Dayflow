import { ArrowUpRight, Construction } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function PlaceholderPage({ title, description, backTo = '/employee' }) {
  return <div className="placeholder-page"><div className="placeholder-mark"><Construction size={24} /></div><p className="eyebrow">Coming next</p><h1>{title}</h1><p>{description}</p><Link className="button button--dark" to={backTo}>Back to overview <ArrowUpRight size={16} /></Link></div>
}
