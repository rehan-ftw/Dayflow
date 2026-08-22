import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Brand } from '../ui/Brand.jsx'

export function AuthLayout({ eyebrow, title, description, children, footer }) {
  return (
    <main className="auth-layout">
      <section className="auth-intro">
        <Brand />
        <div className="auth-intro-copy">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="auth-intro-description">{description}</p>
        </div>
        <Link className="back-home-link" to="/">
          Back to home <ArrowUpRight size={15} />
        </Link>
      </section>
      <section className="auth-form-pane">
        <div className="mobile-auth-brand"><Brand compact /></div>
        <div className="auth-form-card">
          {children}
          {footer && <div className="auth-footer">{footer}</div>}
        </div>
      </section>
    </main>
  )
}
