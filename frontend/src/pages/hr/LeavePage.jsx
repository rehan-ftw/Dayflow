import { useCallback, useEffect, useState } from 'react'
import api from '../../services/api.js'
import { StatusPill } from '../../components/ui/StatusPill.jsx'

function formatDate(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(new Date(`${value}T00:00:00`))
}

function statusTone(status) {
  if (status === 'Approved') return 'success'
  if (status === 'Rejected') return 'neutral'
  return 'amber'
}

export default function LeavePage() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadRequests = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { data } = await api.get('/api/leave/requests')
      setRequests(data.requests || [])
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load leave requests right now.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRequests()
  }, [loadRequests])

  async function reviewRequest(requestId, action) {
    setActionId(requestId)
    setError('')
    setMessage('')

    try {
      await api.post(`/api/leave/requests/${requestId}/${action}`)
      setMessage(`Leave request ${action === 'approve' ? 'approved' : 'rejected'}.`)
      await loadRequests()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to review this leave request.')
    } finally {
      setActionId(null)
    }
  }

  return (
    <div className="workflow-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">HR workspace</p>
          <h1>Leave requests</h1>
          <p>Review time away and keep balances accurate.</p>
        </div>
      </header>

      {error && <div className="form-alert" role="alert">{error}</div>}
      {message && <div className="notice notice--success" role="status">{message}</div>}

      <section className="workflow-section workflow-section--first" aria-labelledby="leave-requests-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Requests</span>
            <h2 id="leave-requests-heading">Team leave</h2>
          </div>
          <span className="section-meta">{requests.filter((request) => request.status === 'Pending').length} pending</span>
        </div>
        {loading ? (
          <div className="empty-state">Loading leave requests<span className="loading-dots">...</span></div>
        ) : requests.length === 0 ? (
          <div className="empty-state">No leave requests yet.</div>
        ) : (
          <div className="mvp-table mvp-table--leave">
            <div className="mvp-table-row mvp-table-row--head"><span>Employee</span><span>Leave type</span><span>Dates</span><span>Days</span><span>Status</span><span>Action</span></div>
            {requests.map((request) => (
              <div className="mvp-table-row" key={request.id}>
                <span><strong>{request.employeeName}</strong><small>{request.employeeCode}</small></span>
                <span>{request.leaveType}</span>
                <span>{formatDate(request.startDate)} – {formatDate(request.endDate)}</span>
                <span>{request.days}</span>
                <StatusPill tone={statusTone(request.status)}>{request.status}</StatusPill>
                <span className="table-actions">
                  {request.status === 'Pending' ? (
                    <>
                      <button className="table-action table-action--approve" type="button" disabled={actionId !== null} onClick={() => reviewRequest(request.id, 'approve')}>Approve</button>
                      <button className="table-action" type="button" disabled={actionId !== null} onClick={() => reviewRequest(request.id, 'reject')}>Reject</button>
                    </>
                  ) : '—'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
