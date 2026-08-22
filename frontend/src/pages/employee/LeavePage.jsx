import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, CalendarDays } from 'lucide-react'
import api from '../../services/api.js'
import { FormField } from '../../components/ui/FormField.jsx'
import { StatusPill } from '../../components/ui/StatusPill.jsx'

function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`))
}

function statusTone(status) {
  if (status === 'Approved') return 'success'
  if (status === 'Rejected') return 'neutral'
  return 'amber'
}

const initialForm = { leaveTypeId: '', startDate: '', endDate: '', remarks: '' }

export default function LeavePage() {
  const [balances, setBalances] = useState([])
  const [requests, setRequests] = useState([])
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadLeave = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [{ data: balanceData }, { data: requestData }] = await Promise.all([
        api.get('/api/leave/balance'),
        api.get('/api/leave/requests'),
      ])
      setBalances(balanceData.balances || [])
      setRequests(requestData.requests || [])
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load leave information right now.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadLeave()
  }, [loadLeave])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setMessage('')

    try {
      await api.post('/api/leave/requests', {
        ...form,
        leaveTypeId: Number(form.leaveTypeId),
      })
      setForm(initialForm)
      setMessage('Leave request submitted for review.')
      await loadLeave()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to submit leave request right now.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="workflow-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Employee workspace</p>
          <h1>Leave</h1>
          <p>Check your balance and keep requests in one place.</p>
        </div>
      </header>

      {error && <div className="form-alert" role="alert">{error}</div>}
      {message && <div className="notice notice--success" role="status">{message}</div>}

      <section className="workflow-section workflow-section--first" aria-labelledby="leave-balance-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Balance</span>
            <h2 id="leave-balance-heading">Available leave</h2>
          </div>
          <span className="section-meta">Current year</span>
        </div>
        {loading ? (
          <div className="empty-state">Loading leave balance<span className="loading-dots">...</span></div>
        ) : balances.length === 0 ? (
          <div className="empty-state">No leave types have been configured yet.</div>
        ) : (
          <div className="leave-balance-list">
            {balances.map((balance) => (
              <div className="leave-balance-row" key={balance.leaveTypeId}>
                <span><strong>{balance.leaveType} Leave</strong><small>{balance.leaveType === 'Unpaid' ? 'Available when needed' : `${balance.usedDays} days used this year`}</small></span>
                <strong>{balance.remainingDays === null ? 'Available' : `${balance.remainingDays} days remaining`}</strong>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="workflow-section" aria-labelledby="request-leave-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">New request</span>
            <h2 id="request-leave-heading">Request leave</h2>
          </div>
        </div>
        <form className="workflow-form" onSubmit={handleSubmit}>
          <div className="form-grid form-grid--two">
            <FormField label="Leave type" id="leaveTypeId">
              <select id="leaveTypeId" name="leaveTypeId" value={form.leaveTypeId} onChange={updateField} required>
                <option value="">Choose a leave type</option>
                {balances.map((balance) => <option value={balance.leaveTypeId} key={balance.leaveTypeId}>{balance.leaveType}</option>)}
              </select>
            </FormField>
            <FormField label="Remarks" id="remarks" hint="Optional">
              <input id="remarks" name="remarks" value={form.remarks} onChange={updateField} placeholder="A short note for HR" />
            </FormField>
          </div>
          <div className="form-grid form-grid--two">
            <FormField label="Start date" id="startDate" icon={CalendarDays}>
              <input id="startDate" name="startDate" type="date" value={form.startDate} onChange={updateField} required />
            </FormField>
            <FormField label="End date" id="endDate" icon={CalendarDays}>
              <input id="endDate" name="endDate" type="date" value={form.endDate} onChange={updateField} required />
            </FormField>
          </div>
          <button className="button button--dark" type="submit" disabled={submitting || balances.length === 0}>{submitting ? 'Submitting...' : 'Submit request'} <ArrowRight size={16} /></button>
        </form>
      </section>

      <section className="workflow-section" aria-labelledby="my-requests-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">History</span>
            <h2 id="my-requests-heading">My requests</h2>
          </div>
        </div>
        {loading ? (
          <div className="empty-state">Loading requests<span className="loading-dots">...</span></div>
        ) : requests.length === 0 ? (
          <div className="empty-state">You have not submitted a leave request.</div>
        ) : (
          <div className="record-list">
            {requests.map((request) => (
              <div className="leave-request-row" key={request.id}>
                <span><strong>{request.leaveType} leave</strong><small>{formatDate(request.startDate)} – {formatDate(request.endDate)} · {request.days} day{request.days === 1 ? '' : 's'}</small></span>
                <StatusPill tone={statusTone(request.status)}>{request.status}</StatusPill>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
