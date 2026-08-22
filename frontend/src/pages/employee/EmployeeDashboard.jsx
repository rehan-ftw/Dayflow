import { useEffect, useState } from 'react'
import { ArrowUpRight, CalendarDays, Check, Clock3, Plane, WalletCards } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import api from '../../services/api.js'

function DataPoint({ label, value, detail }) {
  return (
    <div className="data-point">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  )
}

function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(new Date(`${value}T00:00:00`))
}

export default function EmployeeDashboard() {
  const { user } = useAuth()
  const [attendance, setAttendance] = useState(null)
  const [balance, setBalance] = useState(null)
  const [requestCount, setRequestCount] = useState(0)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const greetingName = user?.firstName || 'Rehan'
  const date = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())

  useEffect(() => {
    Promise.all([
      api.get('/api/attendance/today'),
      api.get('/api/attendance/history'),
      api.get('/api/leave/balance'),
      api.get('/api/leave/requests'),
    ])
      .then(([todayResponse, historyResponse, balanceResponse, requestResponse]) => {
        setAttendance(todayResponse.data.attendance)
        setRecent(historyResponse.data.records || [])
        const paidBalance = (balanceResponse.data.balances || []).find((item) => item.leaveType === 'Paid')
        setBalance(paidBalance || null)
        setRequestCount((requestResponse.data.requests || []).filter((item) => item.status === 'Pending').length)
      })
      .catch((requestError) => {
        setError(requestError.response?.data?.message || 'Some workspace data could not be loaded.')
      })
      .finally(() => setLoading(false))
  }, [])

  const attendanceTitle = loading
    ? 'Loading attendance...'
    : !attendance
      ? 'Not checked in'
      : attendance.checkOut
        ? 'Completed'
        : 'Working'
  const attendanceDetail = !attendance
    ? 'Open attendance to start your workday.'
    : attendance.checkOut
      ? `${attendance.checkIn} – ${attendance.checkOut}`
      : `Working since ${attendance.checkIn}`

  return (
    <div className="dashboard-page">
      <header className="dashboard-hero">
        <div>
          <p className="eyebrow">{date}</p>
          <h1>Good morning, <span>{greetingName}</span></h1>
          <p className="dashboard-lede">Here’s what your workday looks like.</p>
        </div>
      </header>

      {error && <div className="form-alert" role="alert">{error}</div>}

      <section className="dashboard-section dashboard-section--first" aria-labelledby="today-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Today</span>
            <h2 id="today-heading">Attendance</h2>
          </div>
          <Link className="text-button" to="/employee/attendance">Open attendance <ArrowUpRight size={15} /></Link>
        </div>
        <div className="attendance-row">
          <span className={`status-marker ${attendance ? 'status-marker--active' : ''}`}>{attendance ? <Check size={16} /> : <Clock3 size={16} />}</span>
          <div className="row-primary">
            <strong>{attendanceTitle}</strong>
            <span>{attendanceDetail}</span>
          </div>
          <div className="row-value">
            <strong>{attendance?.checkIn || '—'}</strong>
            <span>Check-in</span>
          </div>
          <Link className="button button--outline" to="/employee/attendance">Manage <ArrowUpRight size={15} /></Link>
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
          <DataPoint label="Today" value={attendance ? (attendance.checkOut ? 'Complete' : 'Working') : 'Not started'} detail="Attendance status" />
          <DataPoint label="Paid leave remaining" value={balance ? `${balance.remainingDays} days` : '—'} detail={balance ? 'Current year' : 'No balance configured'} />
          <DataPoint label="Open leave requests" value={requestCount} detail="Awaiting review" />
        </div>
      </section>

      <section className="dashboard-section" aria-labelledby="activity-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">My activity</span>
            <h2 id="activity-heading">Recent attendance</h2>
          </div>
          <Link className="text-button" to="/employee/attendance">View all <ArrowUpRight size={15} /></Link>
        </div>
        {recent.length === 0 ? (
          <div className="empty-state">No attendance records yet.</div>
        ) : (
          <div className="activity-table">
            {recent.slice(0, 3).map((record) => (
              <div className="activity-row" key={record.id}>
                <span className="activity-date">{formatDate(record.attendanceDate)}</span>
                <span className="activity-event"><strong>{record.status}</strong><small>{record.checkIn ? `Checked in ${record.checkIn}` : 'No check-in recorded'}</small></span>
                <span className="activity-time">{record.checkOut ? record.checkOut : 'In progress'}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="dashboard-section quick-section" aria-labelledby="quick-actions-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Quick actions</span>
            <h2 id="quick-actions-heading">Keep moving</h2>
          </div>
        </div>
        <div className="quick-links">
          <Link to="/employee/leave"><span><Plane size={16} /> Request leave</span><ArrowUpRight size={15} /></Link>
          <Link to="/employee/attendance"><span><Clock3 size={16} /> View attendance</span><ArrowUpRight size={15} /></Link>
          <Link to="/employee/payroll"><span><WalletCards size={16} /> View payslips</span><ArrowUpRight size={15} /></Link>
          <Link to="/employee/attendance"><span><CalendarDays size={16} /> Open calendar</span><ArrowUpRight size={15} /></Link>
        </div>
      </section>

      <p className="data-note"><span>i</span> Attendance and leave values are loaded from your Dayflow workspace.</p>
    </div>
  )
}
