import { useState, useEffect } from 'react'
import Heatmap from '../components/Heatmap'
import client from '../api/client'

export default function HeatmapPage() {
  const [points,  setPoints]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    client.get('/api/v1/fraud/heatmap')
      .then(setPoints)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-wrap">
      <div className="card" style={{ paddingBottom: 0 }}>
        <div className="card-title" style={{ marginBottom: 12 }}>
          <span className="accent">⊕</span> Fraud Heatmap — Flagged Transaction Locations
        </div>

        {loading
          ? <div className="empty"><div className="empty-icon">◌</div>Loading map data...</div>
          : <Heatmap points={points} />
        }

        <div style={{ padding: '14px 0', display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted2)' }}>
            {points.length} fraud cluster{points.length !== 1 ? 's' : ''} loaded
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 32, height: 6, borderRadius: 3,
              background: 'linear-gradient(90deg,#00E5A0,#FFB300,#FF4560)'
            }}/>
            <span style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--muted2)' }}>
              low → high density
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
