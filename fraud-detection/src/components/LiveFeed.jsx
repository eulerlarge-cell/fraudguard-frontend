import { useEffect, useState } from 'react'
import { getSocket } from '../api/socket'

function reasonBadge(r) {
  const map = {
    HIGH_VELOCITY: { cls: 'badge-red', label: 'HIGH_VELOCITY' },
    DAILY_LIMIT_EXCEEDED: { cls: 'badge-amber', label: 'DAILY_LIMIT' },
    GEO_VELOCITY: { cls: 'badge-blue', label: 'GEO_VELOCITY' },
  }
  const b = map[r] || { cls: 'badge-green', label: r }
  return <span className={`badge ${b.cls}`}>{b.label}</span>
}

export default function LiveFeed() {
  const [alerts, setAlerts] = useState([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const socket = getSocket()

    // Track connection status
    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    if (socket.connected) setConnected(true)

    // Listen for fraud alerts
    socket.on('fraud.detected', (alert) => {
      setAlerts((prev) => [alert, ...prev].slice(0, 50)) // keep last 50
    })

    return () => {
      socket.off('fraud.detected')
      socket.off('connect')
      socket.off('disconnect')
    }
  }, [])

  return (
    <div className="card">
      <div className="card-title">
        <span className="accent">◉</span> Live Fraud Feed
        <div style={{
          marginLeft: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 11,
          fontFamily: 'var(--mono)',
          color: connected ? 'var(--accent)' : 'var(--muted)',
        }}>
          <div style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: connected ? 'var(--accent)' : 'var(--muted)',
            boxShadow: connected ? '0 0 8px var(--accent)' : 'none',
            animation: connected ? 'pulse 2s infinite' : 'none',
          }} />
          {connected ? 'WebSocket connected' : 'WebSocket disconnected'}
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">◉</div>
          Waiting for real-time fraud alerts...
          <div style={{ marginTop: 8, fontSize: 11, color: 'var(--muted)' }}>
            Run a transaction in Live Analyser or Ingest tab to see alerts here
          </div>
        </div>
      ) : (
        <div style={{ maxHeight: 420, overflowY: 'auto' }}>
          {alerts.map((alert, i) => (
            <div key={i} style={{
              padding: '12px 0',
              borderBottom: '1px solid var(--border)',
              animation: i === 0 ? 'fadeUp .3s ease' : 'none',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
            }}>
              {/* Icon */}
              <div style={{ fontSize: 20, marginTop: 2 }}>🚨</div>

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 6,
                  flexWrap: 'wrap',
                }}>
                  <span style={{
                    fontFamily: 'var(--mono)',
                    fontSize: 12,
                    color: 'var(--accent)',
                    fontWeight: 700,
                  }}>
                    {alert.userId}
                  </span>
                  {(alert.reasons || []).map((r) => (
                    <span key={r}>{reasonBadge(r)}</span>
                  ))}
                  <span style={{
                    fontFamily: 'var(--mono)',
                    fontSize: 11,
                    color: 'var(--warn)',
                    fontWeight: 700,
                  }}>
                    ${parseFloat(alert.amount).toLocaleString()}
                  </span>
                </div>

                <div style={{
                  display: 'flex',
                  gap: 16,
                  flexWrap: 'wrap',
                  fontFamily: 'var(--mono)',
                  fontSize: 11,
                  color: 'var(--muted2)',
                }}>
                  <span>📍 {alert.location || '—'}</span>
                  <span>🏪 {alert.merchant}</span>
                  <span style={{ color: 'var(--danger)' }}>
                    risk {(alert.riskScore || 0).toFixed(2)}
                  </span>
                  <span>{new Date(alert.timestamp).toLocaleTimeString()}</span>
                </div>

                {/* Metadata extras */}
                {alert.metadata && (
                  <div style={{
                    marginTop: 6,
                    display: 'flex',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}>
                    {alert.metadata.velocityCount && (
                      <span style={{
                        fontSize: 10,
                        fontFamily: 'var(--mono)',
                        background: 'rgba(255,69,96,.1)',
                        color: 'var(--danger)',
                        padding: '2px 6px',
                        borderRadius: 4,
                      }}>
                        {alert.metadata.velocityCount} txns/min
                      </span>
                    )}
                    {alert.metadata.distanceKm && (
                      <span style={{
                        fontSize: 10,
                        fontFamily: 'var(--mono)',
                        background: 'rgba(59,130,246,.1)',
                        color: 'var(--blue)',
                        padding: '2px 6px',
                        borderRadius: 4,
                      }}>
                        {alert.metadata.distanceKm} km in {alert.metadata.timeDiffSeconds}s
                      </span>
                    )}
                    {alert.metadata.dailyTotal && (
                      <span style={{
                        fontSize: 10,
                        fontFamily: 'var(--mono)',
                        background: 'rgba(255,179,0,.1)',
                        color: 'var(--warn)',
                        padding: '2px 6px',
                        borderRadius: 4,
                      }}>
                        daily total ${parseFloat(alert.metadata.dailyTotal).toLocaleString()}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {alerts.length > 0 && (
        <div style={{
          marginTop: 12,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span style={{
            fontFamily: 'var(--mono)',
            fontSize: 11,
            color: 'var(--muted2)',
          }}>
            {alerts.length} alert{alerts.length !== 1 ? 's' : ''} received
          </span>
          <button
            className="btn btn-ghost"
            style={{ fontSize: 11, padding: '6px 12px' }}
            onClick={() => setAlerts([])}
          >
            Clear
          </button>
        </div>
      )}
    </div>
  )
}
