import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, Check, Clock3 } from 'lucide-react'
import api from '../../services/api.js'

function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`))
}

function getStatus(attendance) {
  if (!attendance) return { label: 'Not checked in', detail: 'Your attendance has not started today.', tone: 'neutral' }
  if (!attendance.checkOut) return { label: 'Working', detail: `Working since ${attendance.checkIn}.`, tone: 'active' }
  return { label: 'Completed', detail: `${attendance.checkIn} → ${attendance.checkOut}`, tone: 'complete' }
}

export default function AttendancePage() {
  const [today, setToday] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [action, setAction] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadAttendance = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [{ data: todayData }, { data: recentData }] = await Promise.all([
        api.get('/api/attendance/today'),
        api.get('/api/attendance/history'),
      ])
      setToday(todayData.attendance)
      setRecent(recentData.records || [])
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load attendance right now.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAttendance()
  }, [loadAttendance])

  async function handleAction(type) {
    setAction(type)
    setError('')
    setMessage('')

    try {
      await api.post(`/api/attendance/${type}`)
      setMessage(type === 'check-in' ? 'You are checked in.' : 'Your workday has been checked out.')
      await loadAttendance()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update attendance right now.')
    } finally {
      setAction('')
    }
  }

  const status = getStatus(today)

  return (
    <div className="workflow-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Employee workspace</p>
          <h1>Attendance</h1>
          <p>Keep today’s workday accurate, one check-in at a time.</p>
        </div>
      </header>

      {error && <div className="form-alert" role="alert">{error}</div>}
      {message && <div className="notice notice--success" role="status"><Check size={16} /> {message}</div>}

      <section className="workflow-section workflow-section--first" aria-labelledby="today-attendance-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Today</span>
            <h2 id="today-attendance-heading">Current status</h2>
          </div>
          <span className="section-meta">{formatDate(today?.attendanceDate || new Date().toISOString().slice(0, 10))}</span>
        </div>

        {loading ? (
          <div className="empty-state">Loading today’s attendance<span className="loading-dots">...</span></div>
        ) : (
          <div className={`attendance-state attendance-state--${status.tone}`}>
            <div className="attendance-state-icon">{status.tone === 'neutral' ? <Clock3 size={19} /> : <Check size={19} />}</div>
            <div>
              <strong>{status.label}</strong>
              <span>{status.detail}</span>
            </div>
            <div className="attendance-state-actions">
              {!today && <button className="button button--dark" type="button" onClick={() => handleAction('check-in')} disabled={Boolean(action)}>{action === 'check-in' ? 'Checking in...' : 'Check in'} <ArrowRight size={16} /></button>}
              {today && !today.checkOut && <button className="button button--outline" type="button" onClick={() => handleAction('check-out')} disabled={Boolean(action)}>{action === 'check-out' ? 'Checking out...' : 'Check out'} <ArrowRight size={16} /></button>}
            </div>
          </div>
        )}
      </section>

      <section className="workflow-section" aria-labelledby="recent-attendance-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">History</span>
            <h2 id="recent-attendance-heading">Recent attendance</h2>
          </div>
        </div>
        {loading ? (
          <div className="empty-state">Loading recent records<span className="loading-dots">...</span></div>
        ) : recent.length === 0 ? (
          <div className="empty-state">No attendance records yet.</div>
        ) : (
          <div className="record-list">
            {recent.map((record) => (
              <div className="record-row" key={record.id}>
                <span className="record-date">{formatDate(record.attendanceDate)}</span>
                <span className="record-main"><strong>{record.status}</strong><small>{record.checkIn ? `Checked in ${record.checkIn}` : 'No check-in recorded'}</small></span>
                <span className="record-time">{record.checkOut ? `Checked out ${record.checkOut}` : 'In progress'}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
