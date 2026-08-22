import { ArrowUpRight, CalendarDays, Check, Clock3, FileText, Plane, WalletCards } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'

const activity = [
  { date: 'Today', label: 'Checked in', detail: 'Attendance recorded', time: '09:12 AM' },
  { date: 'Yesterday', label: 'Checked out', detail: 'Wednesday workday', time: '06:14 PM' },
  { date: '20 Aug', label: 'Leave approved', detail: 'Personal leave · 1 day', time: '04:20 PM' },
]

function DataPoint({ label, value, detail }) {
  return (
    <div className="data-point">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  )
}

export default function EmployeeDashboard() {
  const { user } = useAuth()
  const greetingName = user?.firstName || 'Rehan'
  const date = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())

  return (
    <div className="dashboard-page">
      <header className="dashboard-hero">
        <div>
          <p className="eyebrow">{date}</p>
          <h1>Good morning, <span>{greetingName}</span></h1>
          <p className="dashboard-lede">Here’s what your workday looks like.</p>
        </div>
        <span className="preview-badge"><span /> Preview data</span>
      </header>

      <section className="dashboard-section dashboard-section--first" aria-labelledby="today-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Today</span>
            <h2 id="today-heading">Attendance</h2>
          </div>
          <span className="section-meta">Tuesday · 22 Aug</span>
        </div>
        <div className="attendance-row">
          <span className="status-marker status-marker--active"><Check size={16} /></span>
          <div className="row-primary">
            <strong>Checked in</strong>
            <span>Working for 4h 18m</span>
          </div>
          <div className="row-value">
            <strong>09:12 AM</strong>
            <span>Start time</span>
          </div>
          <button className="button button--outline" type="button">Check out <ArrowUpRight size={15} /></button>
        </div>
      </section>

      <section className="dashboard-section" aria-labelledby="summary-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Overview</span>
            <h2 id="summary-heading">Work summary</h2>
          </div>
        </div>
        <div className="data-strip data-strip--three">
          <DataPoint label="Attendance this month" value="21 / 22 days" detail="One day remaining" />
          <DataPoint label="Leave remaining" value="8 days" detail="Annual balance" />
          <DataPoint label="Next payroll" value="31 Aug" detail="August 2026" />
        </div>
      </section>

      <section className="dashboard-section" aria-labelledby="activity-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">My activity</span>
            <h2 id="activity-heading">Recent updates</h2>
          </div>
          <button className="text-button" type="button">View all <ArrowUpRight size={15} /></button>
        </div>
        <div className="activity-table">
          {activity.map((item) => (
            <div className="activity-row" key={`${item.date}-${item.label}`}>
              <span className="activity-date">{item.date}</span>
              <span className="activity-event"><strong>{item.label}</strong><small>{item.detail}</small></span>
              <span className="activity-time">{item.time}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-section quick-section" aria-labelledby="quick-actions-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Quick actions</span>
            <h2 id="quick-actions-heading">Keep moving</h2>
          </div>
        </div>
        <div className="quick-links">
          <button type="button"><span><Plane size={16} /> Request leave</span><ArrowUpRight size={15} /></button>
          <button type="button"><span><Clock3 size={16} /> View attendance</span><ArrowUpRight size={15} /></button>
          <button type="button"><span><WalletCards size={16} /> View payslips</span><ArrowUpRight size={15} /></button>
          <button type="button"><span><CalendarDays size={16} /> Open calendar</span><ArrowUpRight size={15} /></button>
        </div>
      </section>

      <p className="data-note"><span>i</span> The workspace uses preview data until the attendance, leave and payroll APIs are connected.</p>
    </div>
  )
}
