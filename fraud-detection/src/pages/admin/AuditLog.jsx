import { useState, useEffect, useCallback } from 'react'
import client from '../../api/client'

const actionColors = {
  LOGIN:            { bg: 'rgba(0,229,160,.12)',  color: 'var(--accent)',  label: 'LOGIN'            },
  LOGOUT:           { bg: 'rgba(90,112,128,.12)', color: 'var(--muted2)', label: 'LOGOUT'           },
  REGISTER:         { bg: 'rgba(0,150,255,.12)',  color: 'var(--blue)',   label: 'REGISTER'         },
  PASSWORD_CHANGED: { bg: 'rgba(255,180,0,.12)',  color: 'var(--warn)',   label: 'PASSWORD CHANGED' },
  PASSWORD_RESET:   { bg: 'rgba(255,180,0,.12)',  color: 'var(--warn)',   label: 'PASSWORD RESET'   },
  ROLE_CHANGED:     { bg: 'rgba(255,69,96,.12)',  color: 'var(--danger)', label: 'ROLE CHANGED'     },
  STATUS_CHANGED:   { bg: 'rgba(255,69,96,.12)',  color: 'var(--danger)', label: 'STATUS CHANGED'   },
  PROFILE_UPDATED:  { bg: 'rgba(0,150,255,.12)',  color: 'var(--blue)',   label: 'PROFILE UPDATED'  },
}

function ActionBadge({ action }) {
  const style = actionColors[action] || {
    bg: 'rgba(90,112,128,.12)', color: 'var(--muted2)', label: action,
  }
  return (
    <span style={{
      fontSize: 10,
      fontFamily: 'var(--mono)',
      fontWeight: 700,
      padding: '3px 8px',
      borderRadius: 4,
      background: style.bg,
      color: style.color,
      border: `1px solid ${style.color}50`,
      whiteSpace: 'nowrap',
    }}>
      {style.label}
    </span>
  )
}

function MetaCell({ metadata }) {
  if (!metadata || Object.keys(metadata).length === 0) return (
    <span style={{ color: 'var(--muted)', fontSize: 11, fontFamily: 'var(--mono)' }}>—</span>
  )
  return (
    <span style={{
      fontSize: 11,
      fontFamily: 'var(--mono)',
      color: 'var(--muted2)',
    }}>
      {Object.entries(metadata)
        .map(([k, v]) => `${k}: ${v}`)
        .join(' · ')
      }
    </span>
  )
}

export default function AuditLog() {
  const [logs, setLogs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [page, setPage]       = useState(1)
  const [total, setTotal]     = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const LIMIT = 50

  const fetchLogs = useCallback(async (p = 1) => {
    setLoading(true)
    setError('')
    try {
      const data = await client.get(`/audit?page=${p}&limit=${LIMIT}`)
      setLogs(data.data || [])
      setTotal(data.total || 0)
      setTotalPages(data.totalPages || 1)
      setPage(p)
    } catch (err) {
      setError(err.message || 'Failed to load audit logs')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchLogs(1) }, [fetchLogs])

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1100, margin: '0 auto' }}>

      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 28,
        flexWrap: 'wrap',
        gap: 12,
      }}>
        <div>
          <div style={{
            fontSize: 22, fontWeight: 800,
            letterSpacing: '-.02em', marginBottom: 4,
          }}>
            Audit Log
          </div>
          <div style={{
            fontSize: 13, color: 'var(--muted2)',
            fontFamily: 'var(--mono)',
          }}>
            {total} events tracked
          </div>
        </div>

        <button
          onClick={() => fetchLogs(page)}
          style={{
            background: 'none',
            border: '1px solid var(--border2)',
            borderRadius: 6,
            color: 'var(--muted2)',
            fontSize: 12,
            fontFamily: 'var(--mono)',
            padding: '6px 14px',
            cursor: 'pointer',
          }}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          background: 'rgba(255,69,96,.1)',
          border: '1px solid rgba(255,69,96,.3)',
          borderRadius: 8,
          padding: '10px 14px',
          marginBottom: 20,
          fontSize: 13,
          color: 'var(--danger)',
          fontFamily: 'var(--mono)',
        }}>
          {error}
          <button
            onClick={() => setError('')}
            style={{
              marginLeft: 12, background: 'none', border: 'none',
              color: 'var(--danger)', cursor: 'pointer', fontSize: 13,
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Table */}
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        overflow: 'hidden',
      }}>

        {/* Table header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '160px 1fr 140px 1fr 140px',
          padding: '12px 20px',
          borderBottom: '1px solid var(--border)',
          fontSize: 11,
          fontFamily: 'var(--mono)',
          color: 'var(--muted2)',
          textTransform: 'uppercase',
          letterSpacing: '.06em',
          gap: 12,
        }}>
          <span>Action</span>
          <span>User</span>
          <span>IP Address</span>
          <span>Details</span>
          <span>Time</span>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{
            padding: '40px 20px',
            textAlign: 'center',
            color: 'var(--muted2)',
            fontFamily: 'var(--mono)',
            fontSize: 13,
          }}>
            <span className="spinner" style={{ marginRight: 8 }} />
            Loading audit logs...
          </div>
        )}

        {/* Empty */}
        {!loading && logs.length === 0 && (
          <div style={{
            padding: '40px 20px',
            textAlign: 'center',
            color: 'var(--muted2)',
            fontFamily: 'var(--mono)',
            fontSize: 13,
          }}>
            No audit logs found
          </div>
        )}

        {/* Rows */}
        {!loading && logs.map((log, i) => (
          <div
            key={log.id}
            style={{
              display: 'grid',
              gridTemplateColumns: '160px 1fr 140px 1fr 140px',
              padding: '12px 20px',
              borderBottom: i < logs.length - 1 ? '1px solid var(--border)' : 'none',
              alignItems: 'center',
              gap: 12,
              transition: 'background .15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            {/* Action badge */}
            <div>
              <ActionBadge action={log.action} />
            </div>

            {/* User */}
            <div style={{
              fontSize: 12,
              fontFamily: 'var(--mono)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              <div style={{ color: 'var(--text)', marginBottom: 2 }}>
                {log.userEmail || '—'}
              </div>
              <div style={{ color: 'var(--muted)', fontSize: 10 }}>
                {log.userId?.slice(0, 8)}...
              </div>
            </div>

            {/* IP */}
            <div style={{
              fontSize: 11,
              fontFamily: 'var(--mono)',
              color: 'var(--muted2)',
            }}>
              {log.ipAddress || '—'}
            </div>

            {/* Metadata */}
            <div>
              <MetaCell metadata={log.metadata} />
            </div>

            {/* Time */}
            <div style={{
              fontSize: 11,
              fontFamily: 'var(--mono)',
              color: 'var(--muted)',
            }}>
              {log.createdAt
                ? new Date(log.createdAt).toLocaleString('en-GB', {
                    day: '2-digit', month: 'short',
                    hour: '2-digit', minute: '2-digit',
                  })
                : '—'
              }
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 16,
          fontSize: 12,
          fontFamily: 'var(--mono)',
          color: 'var(--muted2)',
        }}>
          <span>Page {page} of {totalPages} · {total} records</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-ghost"
              onClick={() => fetchLogs(page - 1)}
              disabled={page <= 1}
            >
              ← Prev
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => fetchLogs(page + 1)}
              disabled={page >= totalPages}
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
