import { useState, useEffect, useCallback } from 'react'
import client from '../../api/client'
import { useAuth } from '../../context/AuthContext'

const ROLES = ['admin', 'analyst', 'viewer']

const roleBadge = {
  admin:   { bg: 'rgba(255,69,96,.12)',  color: 'var(--danger)', label: 'ADMIN'   },
  analyst: { bg: 'rgba(255,180,0,.12)',  color: 'var(--warn)',   label: 'ANALYST' },
  viewer:  { bg: 'rgba(0,150,255,.12)',  color: 'var(--blue)',   label: 'VIEWER'  },
}

function StatCard({ label, value, color }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 10,
      padding: '16px 20px',
      flex: 1,
      minWidth: 120,
    }}>
      <div style={{
        fontSize: 11,
        fontFamily: 'var(--mono)',
        color: 'var(--muted2)',
        marginBottom: 6,
        textTransform: 'uppercase',
        letterSpacing: '.06em',
      }}>
        {label}
      </div>
      <div style={{
        fontSize: 28,
        fontWeight: 800,
        color: color || 'var(--text)',
      }}>
        {value}
      </div>
    </div>
  )
}

export default function AdminPanel() {
  const { user: currentUser } = useAuth()
  const [users, setUsers]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [updating, setUpdating] = useState({})

  const fetchUsers = useCallback(async () => {
    try {
      const data = await client.get('/users')
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  async function handleRoleChange(userId, role) {
    setUpdating(u => ({ ...u, [userId + '_role']: true }))
    try {
      const updated = await client.patch(`/users/${userId}/role`, { role })
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: updated.role } : u))
    } catch (err) {
      setError(err.message || 'Failed to update role')
    } finally {
      setUpdating(u => ({ ...u, [userId + '_role']: false }))
    }
  }

  async function handleStatusToggle(userId, isActive) {
    setUpdating(u => ({ ...u, [userId + '_status']: true }))
    try {
      const updated = await client.patch(`/users/${userId}/status`, { isActive: !isActive })
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, isActive: updated.isActive } : u))
    } catch (err) {
      setError(err.message || 'Failed to update status')
    } finally {
      setUpdating(u => ({ ...u, [userId + '_status']: false }))
    }
  }

  const stats = {
    total:    users.length,
    admins:   users.filter(u => u.role === 'admin').length,
    analysts: users.filter(u => u.role === 'analyst').length,
    viewers:  users.filter(u => u.role === 'viewer').length,
    active:   users.filter(u => u.isActive).length,
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1100, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-.02em', marginBottom: 4 }}>
          Admin Panel
        </div>
        <div style={{ fontSize: 13, color: 'var(--muted2)', fontFamily: 'var(--mono)' }}>
          Manage users, roles and access
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap' }}>
        <StatCard label="Total Users"  value={stats.total}    />
        <StatCard label="Active"       value={stats.active}   color="var(--accent)" />
        <StatCard label="Admins"       value={stats.admins}   color="var(--danger)" />
        <StatCard label="Analysts"     value={stats.analysts} color="var(--warn)"   />
        <StatCard label="Viewers"      value={stats.viewers}  color="var(--blue)"   />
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
          gridTemplateColumns: '1fr 1fr 140px 120px 100px',
          padding: '12px 20px',
          borderBottom: '1px solid var(--border)',
          fontSize: 11,
          fontFamily: 'var(--mono)',
          color: 'var(--muted2)',
          textTransform: 'uppercase',
          letterSpacing: '.06em',
          gap: 12,
        }}>
          <span>User</span>
          <span>Email</span>
          <span>Role</span>
          <span>Status</span>
          <span>Joined</span>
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
            Loading users...
          </div>
        )}

        {/* Empty */}
        {!loading && users.length === 0 && (
          <div style={{
            padding: '40px 20px',
            textAlign: 'center',
            color: 'var(--muted2)',
            fontFamily: 'var(--mono)',
            fontSize: 13,
          }}>
            No users found
          </div>
        )}

        {/* Rows */}
        {!loading && users.map((u, i) => {
          const badge       = roleBadge[u.role] || roleBadge.viewer
          const isSelf      = u.id === currentUser?.id
          const roleLoading = updating[u.id + '_role']
          const statLoading = updating[u.id + '_status']

          return (
            <div
              key={u.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 140px 120px 100px',
                padding: '14px 20px',
                borderBottom: i < users.length - 1 ? '1px solid var(--border)' : 'none',
                alignItems: 'center',
                gap: 12,
                opacity: isSelf ? 0.7 : 1,
                transition: 'background .15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {/* Name */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 32, height: 32,
                  borderRadius: '50%',
                  background: badge.bg,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  color: badge.color,
                  flexShrink: 0,
                }}>
                  {(u.name || u.email)[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {u.name || '—'}
                    {isSelf && (
                      <span style={{
                        marginLeft: 6, fontSize: 10,
                        color: 'var(--accent)',
                        fontFamily: 'var(--mono)',
                      }}>
                        (you)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Email */}
              <div style={{
                fontSize: 12,
                fontFamily: 'var(--mono)',
                color: 'var(--muted2)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {u.email}
              </div>

              {/* Role dropdown */}
              <div>
                {isSelf ? (
                  <span style={{
                    fontSize: 10, fontFamily: 'var(--mono)', fontWeight: 700,
                    padding: '3px 8px', borderRadius: 4,
                    background: badge.bg, color: badge.color,
                    border: `1px solid ${badge.color}50`,
                  }}>
                    {badge.label}
                  </span>
                ) : (
                  <select
                    value={u.role}
                    disabled={roleLoading}
                    onChange={e => handleRoleChange(u.id, e.target.value)}
                    style={{
                      background: 'var(--surface2)',
                      border: '1px solid var(--border2)',
                      borderRadius: 6,
                      color: badge.color,
                      fontSize: 11,
                      fontFamily: 'var(--mono)',
                      fontWeight: 700,
                      padding: '4px 8px',
                      cursor: 'pointer',
                      width: '100%',
                    }}
                  >
                    {ROLES.map(r => (
                      <option key={r} value={r}>{r.toUpperCase()}</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Status toggle */}
              <div>
                {isSelf ? (
                  <span style={{
                    fontSize: 11, fontFamily: 'var(--mono)',
                    color: 'var(--accent)',
                  }}>
                    active
                  </span>
                ) : (
                  <button
                    disabled={statLoading}
                    onClick={() => handleStatusToggle(u.id, u.isActive)}
                    style={{
                      background: u.isActive
                        ? 'rgba(0,229,160,.12)'
                        : 'rgba(255,69,96,.12)',
                      border: `1px solid ${u.isActive ? 'rgba(0,229,160,.3)' : 'rgba(255,69,96,.3)'}`,
                      borderRadius: 6,
                      color: u.isActive ? 'var(--accent)' : 'var(--danger)',
                      fontSize: 11,
                      fontFamily: 'var(--mono)',
                      fontWeight: 700,
                      padding: '4px 10px',
                      cursor: statLoading ? 'not-allowed' : 'pointer',
                      transition: 'all .2s',
                    }}
                  >
                    {statLoading ? '...' : u.isActive ? 'ACTIVE' : 'INACTIVE'}
                  </button>
                )}
              </div>

              {/* Joined date */}
              <div style={{
                fontSize: 11,
                fontFamily: 'var(--mono)',
                color: 'var(--muted)',
              }}>
                {u.createdAt
                  ? new Date(u.createdAt).toLocaleDateString('en-GB', {
                      day: '2-digit', month: 'short', year: '2-digit',
                    })
                  : '—'
                }
              </div>
            </div>
          )
        })}
      </div>

      {/* Refresh */}
      <div style={{ marginTop: 16, textAlign: 'right' }}>
        <button
          onClick={fetchUsers}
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
    </div>
  )
}
