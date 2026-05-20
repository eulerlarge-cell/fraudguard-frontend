import { useState, useEffect, useCallback } from 'react'
import StatCard from '../components/StatCard'
import Table from '../components/Table'
import LiveFeed from '../components/LiveFeed'
import FraudTrendsChart from '../components/FraudTrendsChart'
import client from '../api/client'
import { getSocket } from '../api/socket'

function RiskBar({ label, value, total, color }) {
  const pct = total ? Math.round((value / total) * 100) : 0
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        fontSize: 12, fontFamily: 'var(--mono)', marginBottom: 4,
      }}>
        <span style={{ color: 'var(--muted2)' }}>{label}</span>
        <span style={{ color }}>{value} <span style={{ color: 'var(--muted)' }}>({pct}%)</span></span>
      </div>
      <div style={{
        height: 6, background: 'var(--surface2)',
        borderRadius: 3, overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', width: `${pct}%`,
          background: color, borderRadius: 3,
          transition: 'width .4s ease',
        }}/>
      </div>
    </div>
  )
}

function TimelineItem({ item, isLast }) {
  const reasonColor = {
    HIGH_VELOCITY:        'var(--danger)',
    DAILY_LIMIT_EXCEEDED: 'var(--warn)',
    GEO_VELOCITY:         'var(--blue)',
  }
  const color = reasonColor[item.reason] || 'var(--muted2)'

  return (
    <div style={{ display: 'flex', gap: 12, position: 'relative' }}>
      {/* Timeline line */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{
          width: 10, height: 10, borderRadius: '50%',
          background: color, flexShrink: 0, marginTop: 3,
          boxShadow: `0 0 6px ${color}`,
        }}/>
        {!isLast && (
          <div style={{
            width: 1, flex: 1, background: 'var(--border)',
            marginTop: 4,
          }}/>
        )}
      </div>

      {/* Content */}
      <div style={{ paddingBottom: isLast ? 0 : 16, flex: 1 }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          marginBottom: 2,
        }}>
          <span style={{
            fontSize: 11, fontFamily: 'var(--mono)',
            fontWeight: 700, color,
          }}>
            {item.reason}
          </span>
          <span style={{
            fontSize: 10, fontFamily: 'var(--mono)',
            color: 'var(--muted)',
          }}>
            {new Date(item.flaggedAt).toLocaleTimeString('en-GB', {
              hour: '2-digit', minute: '2-digit',
            })}
          </span>
        </div>
        <div style={{
          fontSize: 11, fontFamily: 'var(--mono)',
          color: 'var(--muted2)', marginBottom: 2,
        }}>
          {item.userId} · {item.merchant}
        </div>
        <div style={{
          display: 'flex', gap: 8,
          fontSize: 11, fontFamily: 'var(--mono)',
        }}>
          <span style={{ color: 'var(--warn)' }}>
            ${parseFloat(item.amount).toLocaleString()}
          </span>
          <span style={{ color: 'var(--muted)' }}>
            risk {parseFloat(item.riskScore).toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats]         = useState(null)
  const [recent, setRecent]       = useState([])
  const [loading, setLoading]     = useState(true)
  const [exporting, setExporting] = useState(false)

  const [from, setFrom] = useState('')
  const [to, setTo]     = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ limit: 10, page: 1 })
      if (from) params.set('from', from)
      if (to)   params.set('to', to)

      const [s, r] = await Promise.all([
        client.get('/fraud/stats'),
        client.get(`/fraud/all?${params.toString()}`),
      ])
      setStats(s)
      setRecent(r.data || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [from, to])

  useEffect(() => {
    load()
    const socket = getSocket()
    socket.on('fraud.detected', () => setTimeout(load, 500))
    return () => socket.off('fraud.detected')
  }, [load])

  const getCount = (reason) => {
    if (!stats?.byReason) return 0
    return parseInt(stats.byReason.find((b) => b.reason === reason)?.count || 0)
  }

  const exportAll = async () => {
    setExporting(true)
    try {
      const params = new URLSearchParams({ limit: 500, page: 1 })
      if (from) params.set('from', from)
      if (to)   params.set('to', to)

      const data = await client.get(`/fraud/all?${params.toString()}`)
      const rows = data.data || []
      if (!rows.length) { alert('No records to export'); return }

      const headers = [
        'transactionId', 'userId', 'amount', 'merchant',
        'location', 'reason', 'riskScore', 'flaggedAt',
      ]
      const csvRows = rows.map(r =>
        headers.map(h => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')
      )
      const csv  = [headers.join(','), ...csvRows].join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href     = url
      a.download = `fraud-all-${Date.now()}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      alert(e.message)
    } finally {
      setExporting(false)
    }
  }

  const vel   = getCount('HIGH_VELOCITY')
  const daily = getCount('DAILY_LIMIT_EXCEEDED')
  const geo   = getCount('GEO_VELOCITY')
  const max   = Math.max(vel, daily, geo, 1)

  const risk       = stats?.riskBuckets || {}
  const riskTotal  = (risk.critical || 0) + (risk.high || 0) + (risk.medium || 0) + (risk.low || 0)

  return (
    <div className="page-wrap">

      {/* ✅ Top bar with date filter */}
      <div style={{
        display: 'flex', gap: 10, marginBottom: 20,
        flexWrap: 'wrap', alignItems: 'center',
      }}>
        <button className="btn btn-ghost" onClick={load}>
          ↻ Refresh
        </button>
        <button className="btn btn-ghost" onClick={exportAll} disabled={exporting}>
          {exporting ? '⏳ Exporting...' : '⬇ Export CSV'}
        </button>

        {/* Date range filter */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          marginLeft: 'auto',
          fontFamily: 'var(--mono)', fontSize: 12,
          color: 'var(--muted2)',
        }}>
          <span>From</span>
          <input
            type="date"
            value={from}
            onChange={e => setFrom(e.target.value)}
            className="input"
            style={{ width: 140, padding: '5px 8px', fontSize: 12 }}
          />
          <span>To</span>
          <input
            type="date"
            value={to}
            onChange={e => setTo(e.target.value)}
            className="input"
            style={{ width: 140, padding: '5px 8px', fontSize: 12 }}
          />
          {(from || to) && (
            <button
              className="btn btn-ghost"
              onClick={() => { setFrom(''); setTo('') }}
              style={{ fontSize: 11, padding: '5px 10px' }}
            >
              ✕ Clear
            </button>
          )}
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="stat-grid">
        <StatCard label="Total Flagged" value={stats?.total}    sub="all time"              color="green" />
        <StatCard label="Today"         value={stats?.todayCount ?? 0} sub="flagged today"  color="red"   />
        <StatCard label="High Velocity" value={vel}             sub=">5 txns / 60s"         color="red"   />
        <StatCard label="Daily Limit"   value={daily}           sub=">$10,000 / day"        color="amber" />
        <StatCard label="Geo Velocity"  value={geo}             sub="location jump <2 min"  color="blue"  />
      </div>

      <div className="two-col">
        {/* REASON BARS */}
        <div className="card">
          <div className="card-title"><span className="accent">◈</span> Flags by Reason</div>
          {loading
            ? <div className="empty"><div className="empty-icon">◌</div>Loading...</div>
            : (
              <>
                <div className="reason-row">
                  <div className="reason-header">
                    <span className="reason-name">HIGH_VELOCITY</span>
                    <span className="reason-count" style={{ color: 'var(--danger)' }}>{vel}</span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill bar-velocity" style={{ width: `${(vel / max) * 100}%` }} />
                  </div>
                </div>
                <div className="reason-row">
                  <div className="reason-header">
                    <span className="reason-name">DAILY_LIMIT_EXCEEDED</span>
                    <span className="reason-count" style={{ color: 'var(--warn)' }}>{daily}</span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill bar-daily" style={{ width: `${(daily / max) * 100}%` }} />
                  </div>
                </div>
                <div className="reason-row">
                  <div className="reason-header">
                    <span className="reason-name">GEO_VELOCITY</span>
                    <span className="reason-count" style={{ color: 'var(--blue)' }}>{geo}</span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill bar-geo" style={{ width: `${(geo / max) * 100}%` }} />
                  </div>
                </div>
              </>
            )
          }
        </div>

        {/* TOP USERS */}
        <div className="card">
          <div className="card-title"><span className="accent">◈</span> Top Flagged Users</div>
          {loading
            ? <div className="empty"><div className="empty-icon">◌</div>Loading...</div>
            : (
              stats?.topUsers?.length
                ? stats.topUsers.map((u) => (
                  <div className="user-row" key={u.userId}>
                    <span className="user-id">{u.userId}</span>
                    <div className="user-meta">
                      <span className="badge badge-red">{u.count} flags</span>
                      <span className="badge badge-amber">risk {parseFloat(u.maxRisk).toFixed(2)}</span>
                    </div>
                  </div>
                ))
                : <div className="empty"><div className="empty-icon">◌</div>No data yet</div>
            )
          }
        </div>
      </div>

      {/* ✅ Risk score breakdown + Transaction timeline */}
      <div className="two-col">

        {/* Risk score breakdown */}
        <div className="card">
          <div className="card-title">
            <span className="accent">◈</span> Risk Score Breakdown
          </div>
          {loading
            ? <div className="empty"><div className="empty-icon">◌</div>Loading...</div>
            : riskTotal === 0
              ? <div className="empty"><div className="empty-icon">◌</div>No data yet</div>
              : (
                <>
                  <RiskBar
                    label="Critical (≥ 0.90)"
                    value={risk.critical || 0}
                    total={riskTotal}
                    color="var(--danger)"
                  />
                  <RiskBar
                    label="High (0.75 – 0.89)"
                    value={risk.high || 0}
                    total={riskTotal}
                    color="var(--warn)"
                  />
                  <RiskBar
                    label="Medium (0.50 – 0.74)"
                    value={risk.medium || 0}
                    total={riskTotal}
                    color="var(--blue)"
                  />
                  <RiskBar
                    label="Low (< 0.50)"
                    value={risk.low || 0}
                    total={riskTotal}
                    color="var(--muted2)"
                  />
                  <div style={{
                    marginTop: 16, paddingTop: 12,
                    borderTop: '1px solid var(--border)',
                    fontSize: 11, fontFamily: 'var(--mono)',
                    color: 'var(--muted2)',
                    textAlign: 'right',
                  }}>
                    {riskTotal} total scored transactions
                  </div>
                </>
              )
          }
        </div>

        {/* ✅ Transaction timeline */}
        <div className="card">
          <div className="card-title">
            <span className="accent">◈</span> Transaction Timeline
          </div>
          {loading
            ? <div className="empty"><div className="empty-icon">◌</div>Loading...</div>
            : recent.length === 0
              ? <div className="empty"><div className="empty-icon">◌</div>No recent activity</div>
              : (
                <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                  {recent.map((item, i) => (
                    <TimelineItem
                      key={item.id}
                      item={item}
                      isLast={i === recent.length - 1}
                    />
                  ))}
                </div>
              )
          }
        </div>
      </div>

      <FraudTrendsChart />
      <LiveFeed />

      {/* RECENT TABLE */}
      <div className="card">
        <div className="card-title">
          <span className="accent">◈</span> Recent Flagged Transactions
          {(from || to) && (
            <span style={{
              marginLeft: 8, fontSize: 10,
              fontFamily: 'var(--mono)', color: 'var(--accent)',
            }}>
              {from && `from ${from}`} {to && `to ${to}`}
            </span>
          )}
        </div>
        {loading
          ? <div className="empty"><div className="empty-icon">◌</div>Loading...</div>
          : <Table rows={recent} loading={loading} />
        }
      </div>
    </div>
  )
}
