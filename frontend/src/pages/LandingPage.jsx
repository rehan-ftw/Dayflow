import { ArrowRight, CalendarCheck2, Check, Clock3, FileText, MoveUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Brand } from '../components/ui/Brand.jsx'

export default function LandingPage() {
  return (
    <main className="landing-page">
      <header className="landing-header">
        <Brand />
        <nav className="landing-nav" aria-label="Public navigation">
          <a href="#principles">Why Dayflow</a>
          <Link className="header-signin" to="/login">Sign in <MoveUpRight size={15} /></Link>
        </nav>
      </header>

      <section className="landing-grid">
        <div className="landing-copy">
          <p className="eyebrow">People operations, in one place</p>
          <h1>Your workday, <em>in order.</em></h1>
          <p className="landing-description">Dayflow keeps people, attendance, leave and payroll together in a workspace your team can use every day.</p>
          <div className="landing-actions">
            <Link className="button button--dark" to="/login">Sign in <ArrowRight size={17} /></Link>
            <Link className="button button--text" to="/signup">Create account <MoveUpRight size={16} /></Link>
          </div>
          <div className="landing-proof">
            <span><Check size={15} /> Clear by default</span>
            <span><Check size={15} /> Made for teams</span>
          </div>
        </div>

        <div className="workspace-preview" aria-label="Preview of the Dayflow workspace">
          <div className="preview-topline">
            <span className="preview-eyebrow">DAYFLOW / TODAY</span>
            <span className="preview-date">Tuesday, 22 August 2026</span>
          </div>
          <div className="preview-heading">
            <div>
              <span className="preview-muted">Employee workspace</span>
              <h2>Good morning.</h2>
            </div>
            <span className="preview-status"><span /> Active</span>
          </div>
          <div className="preview-attendance">
            <div><span>Today’s attendance</span><strong>09:12 AM</strong></div>
            <span className="preview-check"><CalendarCheck2 size={17} /> Checked in</span>
          </div>
          <div className="preview-list">
            <div className="preview-list-header"><span>Recent activity</span><span>Today</span></div>
            <div className="preview-list-row"><span className="list-icon"><Clock3 size={15} /></span><span><strong>Checked in</strong><small>Today · 09:12 AM</small></span><span className="list-arrow">↗</span></div>
            <div className="preview-list-row"><span className="list-icon"><FileText size={15} /></span><span><strong>Leave approved</strong><small>Yesterday · 1 day</small></span><span className="list-arrow">↗</span></div>
            <div className="preview-list-row"><span className="list-icon"><FileText size={15} /></span><span><strong>Payslip available</strong><small>28 July · July 2026</small></span><span className="list-arrow">↗</span></div>
          </div>
          <div className="preview-footer"><span>DAYFLOW</span><span>Workspace / Employee</span></div>
        </div>
      </section>

      <section className="landing-principles" id="principles">
        <span className="eyebrow">The Dayflow principle</span>
        <p>Everything your team needs for the workday, without the clutter.</p>
      </section>
    </main>
  )
}
