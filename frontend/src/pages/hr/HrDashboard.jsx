import { ArrowUpRight, Check, Clock3, FileText, UserPlus, UsersRound } from 'lucide-react'
import { StatusPill } from '../../components/ui/StatusPill.jsx'

const attendance = [
  { name: 'Aarav Sharma', team: 'Engineering', status: 'Present', time: '09:04 AM', tone: 'success' },
  { name: 'Neha Kapoor', team: 'Design', status: 'Present', time: '09:18 AM', tone: 'success' },
  { name: 'Rohan Mehta', team: 'Product', status: 'On leave', time: '—', tone: 'amber' },
  { name: 'Ishita Rao', team: 'Finance', status: 'Absent', time: '—', tone: 'neutral' },
]

const pendingActions = [
  { label: 'Leave requests', detail: '3 requests require review', icon: FileText },
  { label: 'Payroll items', detail: '2 records need attention', icon: Clock3 },
  { label: 'Employee updates', detail: '4 profiles are incomplete', icon: UsersRound },
]

const recentActivity = [
  { label: 'Aarav joined the team', detail: 'Today · Engineering' },
  { label: 'Leave approved for Rohan Mehta', detail: 'Yesterday · 1 day' },
  { label: 'Attendance corrected for Neha Kapoor', detail: 'Yesterday · 06:35 PM' },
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

export default function HrDashboard() {
  const date = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())

  return (
    <div className="dashboard-page">
      <header className="dashboard-hero">
        <div>
          <p className="eyebrow">{date}</p>
          <h1>Good morning, <span>HR team</span></h1>
          <p className="dashboard-lede">A clear view of what’s moving across your people today.</p>
        </div>
        <span className="preview-badge"><span /> Preview data</span>
      </header>

      <section className="dashboard-section dashboard-section--first" aria-labelledby="workforce-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Workforce</span>
            <h2 id="workforce-heading">Today at a glance</h2>
          </div>
          <span className="section-meta">Updated 09:30 AM</span>
        </div>
        <div className="data-strip data-strip--four">
          <DataPoint label="Employees" value="128" detail="Across 6 departments" />
          <DataPoint label="Present" value="112" detail="87.5% of workforce" />
          <DataPoint label="On leave" value="09" detail="Across 4 departments" />
          <DataPoint label="Absent" value="07" detail="Needs follow-up" />
        </div>
      </section>

      <section className="dashboard-section" aria-labelledby="attendance-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Today’s attendance</span>
            <h2 id="attendance-heading">Team check-in</h2>
          </div>
          <button className="text-button" type="button">View attendance <ArrowUpRight size={15} /></button>
        </div>
        <div className="table-shell">
          <div className="table-row table-row--head"><span>Employee</span><span>Status</span><span>Check in</span></div>
          {attendance.map((person) => (
            <div className="table-row" key={person.name}>
              <span className="employee-cell"><span className="employee-initial">{person.name.slice(0, 1)}</span><span><strong>{person.name}</strong><small>{person.team}</small></span></span>
              <StatusPill tone={person.tone}>{person.status}</StatusPill>
              <span className="table-value">{person.time}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="dashboard-columns dashboard-columns--hr">
        <section className="dashboard-section" aria-labelledby="pending-heading">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Pending actions</span>
              <h2 id="pending-heading">Needs your review</h2>
            </div>
          </div>
          <div className="action-list">
            {pendingActions.map(({ label, detail, icon: Icon }) => (
              <button type="button" key={label}>
                <span className="action-icon"><Icon size={16} /></span>
                <span><strong>{label}</strong><small>{detail}</small></span>
                <ArrowUpRight size={15} />
              </button>
            ))}
          </div>
        </section>

        <section className="dashboard-section" aria-labelledby="recent-heading">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Recent activity</span>
              <h2 id="recent-heading">What changed</h2>
            </div>
          </div>
          <div className="recent-activity">
            {recentActivity.map((item, index) => (
              <div className="recent-activity-row" key={item.label}>
                <span className={`activity-marker ${index === 0 ? 'activity-marker--active' : ''}`}>{index === 0 ? <UserPlus size={14} /> : <Check size={14} />}</span>
                <span><strong>{item.label}</strong><small>{item.detail}</small></span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <p className="data-note"><span>i</span> Overview values are preview data, ready to be replaced by live HR records.</p>
    </div>
  )
}
