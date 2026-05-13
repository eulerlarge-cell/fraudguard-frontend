import { useState, useEffect, useCallback } from 'react'
import StatCard from '../components/StatCard'
import Table from '../components/Table'
import LiveFeed from '../components/LiveFeed'
import FraudTrendsChart from '../components/FraudTrendsChart'
import client from '../api/client'
import { getSocket } from '../api/socket'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [s, r] = await Promise.all([
        client.get('/fraud/stats'),
        client.get('/fraud/all?limit=10&page=1'),
      ])
      setStats(s)
      setRecent(r.data || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()

    // Real-time: refresh stats and recent table when fraud is detected
    const socket = getSocket()
    socket.on('fraud.detected', () => {
      // Small delay so DB has time to persist before we re-fetch
      setTimeout(load, 500)
    })

    return () => {
      socket.off('fraud.detected')
    }
  }, [load])

  const getCount = (reason) => {
    if (!stats?.byReason) return 0
    return parseInt(stats.byReason.find((b) => b.reason === reason)?.count || 0)
  }

  const exportAll = async () => {
    setExporting(true)
    try {
      const data = await client.get('/fraud/all?limit=500&page=1')
      const rows = data.data || []
      if (!rows.length) { alert('No records to export'); return }

      const headers = [
        'transactionId', 'userId', 'amount', 'merchant',
        'location', 'reason', 'riskScore', 'flaggedAt',
      ]
      const csvRows = rows.map(r =>
        headers.map(h => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')
      )
      const csv = [headers.join(','), ...csvRows].join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `fraud-all-${Date.now()}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      alert(e.message)
    } finally {
      setExporting(false)
    }
  }

  const vel = getCount('HIGH_VELOCITY')
  const daily = getCount('DAILY_LIMIT_EXCEEDED')
  const geo = getCount('GEO_VELOCITY')
  const max = Math.max(vel, daily, geo, 1)

  return (
    <div className="page-wrap">
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <button className="btn btn-ghost" onClick={load}>
          ↻ Refresh
        </button>
        <button className="btn btn-ghost" onClick={exportAll} disabled={exporting}>
          {exporting ? '⏳ Exporting...' : '⬇ Export All CSV'}
        </button>
      </div>

      {/* STAT CARDS */}
      <div className="stat-grid">
        <StatCard label="Total Flagged" value={stats?.total} sub="all time" color="green" />
        <StatCard label="High Velocity" value={vel} sub=">5 txns / 60s" color="red" />
        <StatCard label="Daily Limit" value={daily} sub=">$10,000 / day" color="amber" />
        <StatCard label="Geo Velocity" value={geo} sub="location jump <2 min" color="blue" />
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
      <FraudTrendsChart />

      {/* LIVE FEED */}
      <LiveFeed />

      {/* RECENT TABLE */}
      <div className="card">
        <div className="card-title"><span className="accent">◈</span> Recent Flagged Transactions</div>
        {loading
          ? <div className="empty"><div className="empty-icon">◌</div>Loading...</div>
          : <Table rows={recent} />
        }
      </div>
    </div>
  )
}
