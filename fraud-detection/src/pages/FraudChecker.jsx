import { useState } from 'react'
import Table from '../components/Table'
import client from '../api/client'

export default function FraudChecker() {
  const [userId, setUserId] = useState('')
  const [reason, setReason] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)

  async function search(p = 1) {
    if (!userId.trim()) return
    setLoading(true)
    setPage(p)

    try {
      // ✅ FIXED API CALL (no /v1, correct endpoint)
      const data = await client.get(
        `/fraud/analyse?userId=${encodeURIComponent(userId)}&page=${p}&limit=20`
      )

      setResult(data)
    } catch (e) {
      alert(e?.message || 'API unreachable')
    } finally {
      setLoading(false)
    }
  }

  const rows = result
    ? (result.data || []).filter(r => !reason || r.reason === reason)
    : []

  return (
    <div className="page-wrap">
      <div className="card">
        <div className="card-title">
          <span className="accent">⊘</span> Query Flagged Transactions by User
        </div>

        <div className="search-row">
          <input
            className="input"
            placeholder="Enter userId — e.g. user_0001"
            value={userId}
            onChange={e => setUserId(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && search()}
          />

          <select
            className="input"
            style={{ flex: '0 0 220px' }}
            value={reason}
            onChange={e => setReason(e.target.value)}
          >
            <option value="">All reasons</option>
            <option value="HIGH_VELOCITY">HIGH_VELOCITY</option>
            <option value="DAILY_LIMIT_EXCEEDED">DAILY_LIMIT_EXCEEDED</option>
            <option value="GEO_VELOCITY">GEO_VELOCITY</option>
          </select>

          <button
            className="btn btn-primary"
            onClick={() => search(1)}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" /> Searching...
              </>
            ) : (
              'Search'
            )}
          </button>
        </div>

        {!result ? (
          <div className="empty">
            <div className="empty-icon">⊘</div>
            Enter a userId above to see all fraud flags for that user
          </div>
        ) : (
          <>
            {/* Summary badges */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
              <span className="badge badge-red">
                {result.total} total flags
              </span>

              {(result.riskSummary?.reasons || []).map(s => (
                <span className="badge badge-amber" key={s.reason}>
                  {s.reason}: {s.count}
                </span>
              ))}
            </div>

            {rows.length === 0 ? (
              <div className="empty">
                <div className="empty-icon">✓</div>
                No flags found{reason ? ` for ${reason}` : ''}
              </div>
            ) : (
              <Table rows={rows} />
            )}

            {/* Pagination */}
            {result.totalPages > 1 && (
              <div className="pager">
                <div className="pager-info">
                  Page {result.page} of {result.totalPages} · {result.total} records
                </div>

                <div className="pager-btns">
                  <button
                    className="btn btn-ghost"
                    onClick={() => search(page - 1)}
                    disabled={page <= 1}
                  >
                    ← Prev
                  </button>

                  <button
                    className="btn btn-ghost"
                    onClick={() => search(page + 1)}
                    disabled={page >= result.totalPages}
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
