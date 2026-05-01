import { useState, useEffect } from 'react'
import client from '../api/client'

export default function Header() {
  const [status, setStatus] = useState('connecting...')
  const [ok, setOk]         = useState(false)

  useEffect(() => {
    client.get('/fraud/stats')
      .then(d => {
        setStatus(`${d.status} · ${d.database} · ${d.kafka}`)
        setOk(true)
      })
      .catch(() => {
        setStatus('API unreachable')
        setOk(false)
      })
  }, [])

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 28px',
      background: 'rgba(8,12,16,.92)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border)',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: 34, height: 34,
          background: 'var(--accent)',
          borderRadius: '8px',
          display: 'grid', placeItems: 'center',
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
               stroke="#000" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"/>
            <polyline points="9 12 11 14 15 10"/>
          </svg>
        </div>
        <span style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-.02em' }}>
          Fraud<span style={{ color: 'var(--accent)' }}>Guard</span>
        </span>
      </div>

      {/* Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px',
                    fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--muted2)' }}>
        <div className="dot" style={{ background: ok ? 'var(--accent)' : 'var(--danger)',
                                       boxShadow: ok ? '0 0 8px var(--accent)' : 'none' }}/>
        {status}
      </div>
    </header>
  )
}
