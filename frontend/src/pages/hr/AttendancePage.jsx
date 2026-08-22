import { useCallback, useEffect, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import api from '../../services/api.js'
import { StatusPill } from '../../components/ui/StatusPill.jsx'

function getToday() {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

export default function AttendancePage() {
  const [date, setDate] = useState(getToday)
  const [data, setData] = useState({ summary: { present: 0, absent: 0, onLeave: 0 }, records: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadAttendance = useCallback(async (selectedDate) => {
    setLoading(true)
    setError('')

    try {
      const { data: response } = await api.get('/api/attendance', { params: { date: selectedDate } })
      setData(response)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load team attendance right now.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAttendance(date)
  }, [date, loadAttendance])

  return (
    <div className="workflow-page">
      <header className="page-heading page-heading--split">
        <div>
          <p className="eyebrow">HR workspace</p>
          <h1>Attendance</h1>
          <p>Review team attendance without losing the detail.</p>
        </div>
        <label className="date-filter">
          <span><CalendarDays size={15} /> Date</span>
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
      </header>

      {error && <div className="form-alert" role="alert">{error}</div>}

      <section className="workflow-section workflow-section--first" aria-labelledby="attendance-summary-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Summary</span>
            <h2 id="attendance-summary-heading">Team status</h2>
          </div>
          <span className="section-meta">{date}</span>
        </div>
        <div className="data-strip data-strip--three">
          <div className="data-point"><span>Present</span><strong>{data.summary.present}</strong><small>Checked in</small></div>
          <div className="data-point"><span>Absent</span><strong>{data.summary.absent}</strong><small>No record today</small></div>
          <div className="data-point"><span>On leave</span><strong>{data.summary.onLeave}</strong><small>Approved leave</small></div>
        </div>
      </section>

      <section className="workflow-section" aria-labelledby="attendance-table-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">People</span>
            <h2 id="attendance-table-heading">Attendance records</h2>
          </div>
        </div>
        {loading ? (
          <div className="empty-state">Loading attendance<span className="loading-dots">...</span></div>
        ) : data.records.length === 0 ? (
          <div className="empty-state">No employee records found.</div>
        ) : (
          <div className="mvp-table">
            <div className="mvp-table-row mvp-table-row--head"><span>Employee</span><span>Department</span><span>Status</span><span>Check in</span><span>Check out</span></div>
            {data.records.map((record) => (
              <div className="mvp-table-row" key={record.employeeCode}>
                <span><strong>{record.employeeName}</strong><small>{record.employeeCode}</small></span>
                <span>{record.department}</span>
                <StatusPill tone={record.status === 'Present' ? 'success' : record.status === 'On leave' ? 'amber' : 'neutral'}>{record.status}</StatusPill>
                <span>{record.checkIn || '—'}</span>
                <span>{record.checkOut || '—'}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
