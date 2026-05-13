import { useState, useEffect } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import client from '../api/client'

function buildLast7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return {
      date: d.toISOString().split('T')[0],
      label: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
      HIGH_VELOCITY: 0,
      DAILY_LIMIT_EXCEEDED: 0,
      GEO_VELOCITY: 0,
      total: 0,
    }
  })
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border2)',
      borderRadius: 8,
      padding: '10px 14px',
      fontFamily: 'var(--mono)',
      fontSize: 12,
    }}>
      <div style={{
        color: 'var(--muted2)',
        marginBottom: 6,
        fontSize: 11,
      }}>
        {label}
      </div>
      {payload.map(p => (
        <div key={p.name} style={{
          color: p.color,
          marginBottom: 2,
        }}>
          {p.name}: <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  )
}

export default function FraudTrendsChart() {
  const [data,    setData]    = useState(buildLast7Days())
  const [loading, setLoading] = useState(true)
  const [range,   setRange]   = useState('7d')

  useEffect(() => { fetchTrends() }, [range])

  async function fetchTrends() {
    setLoading(true)
    try {
      const days  = range === '7d' ? 7 : range === '14d' ? 14 : 30
      const limit = days * 100
      const res   = await client.get(`/fraud/all?limit=${limit}&page=1`)
      const rows  = res.data || []

      // Build empty days array
      const template = Array.from({ length: days }, (_, i) => {
        const d = new Date()
        d.setDate(d.getDate() - (days - 1 - i))
        return {
          date:  d.toISOString().split('T')[0],
          label: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
          HIGH_VELOCITY:        0,
          DAILY_LIMIT_EXCEEDED: 0,
          GEO_VELOCITY:         0,
          total:                0,
        }
      })

      // Group rows by date and reason
      rows.forEach(row => {
        const date = new Date(row.flaggedAt).toISOString().split('T')[0]
        const day  = template.find(d => d.date === date)
        if (!day) return
        if (row.reason === 'HIGH_VELOCITY')        day.HIGH_VELOCITY        += 1
        if (row.reason === 'DAILY_LIMIT_EXCEEDED') day.DAILY_LIMIT_EXCEEDED += 1
        if (row.reason === 'GEO_VELOCITY')         day.GEO_VELOCITY         += 1
        day.total += 1
      })

      setData(template)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
        flexWrap: 'wrap',
        gap: 10,
      }}>
        <div className="card-title" style={{ marginBottom: 0 }}>
          <span className="accent">◈</span> Fraud Trends
        </div>

        {/* Range selector */}
        <div style={{ display: 'flex', gap: 4 }}>
          {['7d', '14d', '30d'].map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              style={{
                padding: '4px 12px',
                borderRadius: 6,
                border: '1px solid var(--border2)',
                background: range === r
                  ? 'var(--accent)' : 'transparent',
                color: range === r
                  ? '#000' : 'var(--muted2)',
                fontSize: 11,
                fontFamily: 'var(--mono)',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all .2s',
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="empty" style={{ height: 200 }}>
          <div className="empty-icon">◌</div>
          Loading chart...
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart
            data={data}
            margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorVelocity" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#FF4560" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#FF4560" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorDaily" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#FFB300" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#FFB300" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorGeo" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#3B82F6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,.05)"
            />

            <XAxis
              dataKey="label"
              tick={{ fill: 'var(--muted)', fontSize: 11, fontFamily: 'var(--mono)' }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fill: 'var(--muted)', fontSize: 11, fontFamily: 'var(--mono)' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />

            <Tooltip content={<CustomTooltip />} />

            <Legend
              wrapperStyle={{
                fontSize: 11,
                fontFamily: 'var(--mono)',
                paddingTop: 12,
              }}
            />

            <Area
              type="monotone"
              dataKey="HIGH_VELOCITY"
              name="High Velocity"
              stroke="#FF4560"
              strokeWidth={2}
              fill="url(#colorVelocity)"
              dot={false}
              activeDot={{ r: 4, fill: '#FF4560' }}
            />
            <Area
              type="monotone"
              dataKey="DAILY_LIMIT_EXCEEDED"
              name="Daily Limit"
              stroke="#FFB300"
              strokeWidth={2}
              fill="url(#colorDaily)"
              dot={false}
              activeDot={{ r: 4, fill: '#FFB300' }}
            />
            <Area
              type="monotone"
              dataKey="GEO_VELOCITY"
              name="Geo Velocity"
              stroke="#3B82F6"
              strokeWidth={2}
              fill="url(#colorGeo)"
              dot={false}
              activeDot={{ r: 4, fill: '#3B82F6' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
