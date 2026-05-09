import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import FraudChecker from './pages/FraudChecker'
import LiveAnalyser from './pages/LiveAnalyser'
import HeatmapPage from './pages/HeatmapPage'
import Ingest from './pages/Ingest'
import { getSocket } from './api/socket'

export default function App() {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    const socket = getSocket()

    socket.on('fraud.detected', (alert) => {
      const id = Date.now()

      const reasonLabel = alert.reasons?.[0] === 'HIGH_VELOCITY' ? '⚡ High Velocity'
        : alert.reasons?.[0] === 'DAILY_LIMIT_EXCEEDED' ? '💰 Daily Limit'
          : alert.reasons?.[0] === 'GEO_VELOCITY' ? '🌍 Geo Velocity'
            : '🚨 Fraud'

      setToasts((prev) => [
        ...prev,
        {
          id,
          userId: alert.userId,
          amount: alert.amount,
          reasonLabel,
          riskScore: alert.riskScore,
        },
      ])

      // Auto-remove after 5 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 5000)
    })

    return () => {
      socket.off('fraud.detected')
    }
  }, [])

  return (
    <>
      <Header />
      <Navbar />

      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/checker" element={<FraudChecker />} />
        <Route path="/analyser" element={<LiveAnalyser />} />
        <Route path="/heatmap" element={<HeatmapPage />} />
        <Route path="/ingest" element={<Ingest />} />
      </Routes>

      {/* TOAST NOTIFICATIONS */}
      <div style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxWidth: 320,
      }}>
        {toasts.map((t) => (
          <div
            key={t.id}
            style={{
              background: 'var(--surface)',
              border: '1px solid rgba(255,69,96,.4)',
              borderLeft: '3px solid var(--danger)',
              borderRadius: 'var(--radius)',
              padding: '12px 16px',
              fontFamily: 'var(--mono)',
              fontSize: 12,
              color: 'var(--text)',
              boxShadow: '0 8px 32px rgba(0,0,0,.5)',
              animation: 'fadeUp .3s ease',
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 6,
            }}>
              <span style={{ color: 'var(--danger)', fontWeight: 700 }}>
                🚨 FRAUD DETECTED
              </span>
              <span style={{ color: 'var(--muted)', fontSize: 10 }}>
                risk {(t.riskScore || 0).toFixed(2)}
              </span>
            </div>
            <div style={{ color: 'var(--accent)', marginBottom: 2 }}>{t.userId}</div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              color: 'var(--muted2)',
            }}>
              <span>{t.reasonLabel}</span>
              <span style={{ color: 'var(--warn)' }}>
                ${parseFloat(t.amount).toLocaleString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
