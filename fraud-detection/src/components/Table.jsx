function reasonBadge(r) {
  const map = {
    HIGH_VELOCITY:        { cls: 'badge-red',   label: 'HIGH_VELOCITY' },
    DAILY_LIMIT_EXCEEDED: { cls: 'badge-amber', label: 'DAILY_LIMIT'   },
    GEO_VELOCITY:         { cls: 'badge-blue',  label: 'GEO_VELOCITY'  },
  }
  const b = map[r] || { cls: 'badge-green', label: r }
  return <span className={`badge ${b.cls}`}>{b.label}</span>
}

function SkeletonRow() {
  return (
    <tr>
      {[140, 100, 70, 90, 80, 110, 120].map((w, i) => (
        <td key={i}>
          <div style={{
            height: 12, width: w,
            background: 'var(--surface2)',
            borderRadius: 4,
            animation: 'shimmer 1.4s infinite',
          }}/>
        </td>
      ))}
    </tr>
  )
}

export default function Table({ rows, loading }) {
  if (loading) {
    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Txn ID</th>
              <th>User</th>
              <th>Amount</th>
              <th>Reason</th>
              <th>Risk</th>
              <th>Merchant</th>
              <th>Flagged At</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
          </tbody>
        </table>
      </div>
    )
  }

  if (!rows || rows.length === 0) {
    return (
      <div className="empty">
        <div className="empty-icon">◌</div>
        No records found
      </div>
    )
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Txn ID</th>
            <th>User</th>
            <th>Amount</th>
            <th>Reason</th>
            <th>Risk</th>
            <th>Merchant</th>
            <th>Flagged At</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id || r.transactionId}>
              <td style={{ color: 'var(--muted2)' }}>{r.transactionId}</td>
              <td style={{ color: 'var(--accent)' }}>{r.userId}</td>
              <td style={{ color: 'var(--warn)', fontWeight: 700 }}>
                ${parseFloat(r.amount).toLocaleString()}
              </td>
              <td>{reasonBadge(r.reason)}</td>
              <td>
                <div className="risk-bar">
                  <div className="risk-track">
                    <div className="risk-fill" style={{ width: `${r.riskScore * 100}%` }}/>
                  </div>
                  <span style={{ fontSize: '10px', color: 'var(--muted2)', minWidth: '28px' }}>
                    {r.riskScore?.toFixed(2)}
                  </span>
                </div>
              </td>
              <td style={{ color: 'var(--muted2)' }}>{r.merchant}</td>
              <td style={{ color: 'var(--muted)' }}>
                {new Date(r.flaggedAt).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
