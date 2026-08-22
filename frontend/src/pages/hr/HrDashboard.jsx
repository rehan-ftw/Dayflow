import { useEffect, useState } from 'react'
import { ArrowUpRight, Check, Clock3, FileText, UserPlus, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { StatusPill } from '../../components/ui/StatusPill.jsx'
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

function statusTone(status) {
  if (status === 'Present') return 'success'
  if (status === 'On leave') return 'amber'
  return 'neutral'
}

export default function HrDashboard() {
  const [attendance, setAttendance] = useState({ summary: { present: 0, absent: 0, onLeave: 0 }, records: [] })
  const [leaveRequests, setLeaveRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const date = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())

  useEffect(() => {
    Promise.all([
      api.get('/api/attendance/today'),
      api.get('/api/leave/requests'),
    ])
      .then(([attendanceResponse, leaveResponse]) => {
        setAttendance(attendanceResponse.data)
        setLeaveRequests(leaveResponse.data.requests || [])
      })
      .catch((requestError) => {
        setError(requestError.response?.data?.message || 'Some workforce data could not be loaded.')
      })
      .finally(() => setLoading(false))
  }, [])

  const pendingRequests = leaveRequests.filter((request) => request.status === 'Pending')
  const records = attendance.records || []

  return (
    <div className="dashboard-page">
      <header className="dashboard-hero">
        <div>
          <p className="eyebrow">{date}</p>
          <h1>Good morning, <span>HR team</span></h1>
          <p className="dashboard-lede">A clear view of what’s moving across your people today.</p>
        </div>
      </header>

      {error && <div className="form-alert" role="alert">{error}</div>}

      <section className="dashboard-section dashboard-section--first" aria-labelledby="workforce-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Workforce</span>
            <h2 id="workforce-heading">Today at a glance</h2>
          </div>
          <span className="section-meta">{loading ? 'Loading' : 'Live data'}</span>
        </div>
        <div className="data-strip data-strip--four">
          <DataPoint label="Employees" value={records.length} detail="Employee records" />
          <DataPoint label="Present" value={attendance.summary.present} detail="Checked in" />
          <DataPoint label="On leave" value={attendance.summary.onLeave} detail="Approved leave" />
          <DataPoint label="Absent" value={attendance.summary.absent} detail="No record today" />
        </div>
      </section>

      <section className="dashboard-section" aria-labelledby="attendance-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Today’s attendance</span>
            <h2 id="attendance-heading">Team check-in</h2>
          </div>
          <Link className="text-button" to="/hr/attendance">View attendance <ArrowUpRight size={15} /></Link>
        </div>
        {records.length === 0 ? (
          <div className="empty-state">No employee attendance records yet.</div>
        ) : (
          <div className="table-shell">
            <div className="table-row table-row--head"><span>Employee</span><span>Status</span><span>Check in</span></div>
            {records.slice(0, 6).map((person) => (
              <div className="table-row" key={person.employeeCode}>
                <span className="employee-cell"><span className="employee-initial">{person.employeeName.slice(0, 1)}</span><span><strong>{person.employeeName}</strong><small>{person.department}</small></span></span>
                <StatusPill tone={statusTone(person.status)}>{person.status}</StatusPill>
                <span className="table-value">{person.checkIn || '—'}</span>
              </div>
            ))}
          </div>
        )}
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
            <Link className="action-list-link" to="/hr/leave"><span className="action-icon"><FileText size={16} /></span><span><strong>Leave requests</strong><small>{pendingRequests.length} request{pendingRequests.length === 1 ? '' : 's'} require review</small></span><ArrowUpRight size={15} /></Link>
            <Link className="action-list-link" to="/hr/attendance"><span className="action-icon"><Clock3 size={16} /></span><span><strong>Check attendance</strong><small>Review today’s team records</small></span><ArrowUpRight size={15} /></Link>
            <Link className="action-list-link" to="/hr/employees"><span className="action-icon"><UsersRound size={16} /></span><span><strong>Review employees</strong><small>Open the people directory</small></span><ArrowUpRight size={15} /></Link>
          </div>
        </section>

        <section className="dashboard-section" aria-labelledby="recent-heading">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Recent activity</span>
              <h2 id="recent-heading">Leave requests</h2>
            </div>
          </div>
          {leaveRequests.length === 0 ? (
            <div className="empty-state">No leave activity yet.</div>
          ) : (
            <div className="recent-activity">
              {leaveRequests.slice(0, 3).map((request, index) => (
                <div className="recent-activity-row" key={request.id}>
                  <span className={`activity-marker ${index === 0 ? 'activity-marker--active' : ''}`}>{index === 0 ? <UserPlus size={14} /> : <Check size={14} />}</span>
                  <span><strong>{request.employeeName} · {request.leaveType}</strong><small>{request.startDate} – {request.endDate} · {request.status}</small></span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <p className="data-note"><span>i</span> Attendance and leave values are loaded from your Dayflow workspace.</p>
    </div>
  )
}
