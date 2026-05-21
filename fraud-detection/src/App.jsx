import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/auth/ProtectedRoute'
import Header from './components/Header'
import Navbar from './components/Navbar'
import ColorSwipeCarousel from './components/ColorSwipeCarousel'
import Dashboard    from './pages/Dashboard'
import FraudChecker from './pages/FraudChecker'
import LiveAnalyser from './pages/LiveAnalyser'
import HeatmapPage  from './pages/HeatmapPage'
import Ingest       from './pages/Ingest'
import AdminPanel   from './pages/admin/AdminPanel'
import AuditLog     from './pages/admin/AuditLog'
import Profile      from './pages/Profile'
import Pricing          from './pages/Pricing'          
import PaymentCallback  from './pages/PaymentCallback'     
import Login           from './pages/auth/Login'
import Register        from './pages/auth/Register'
import VerifyOTP       from './pages/auth/VerifyOTP'
import ForgotPassword  from './pages/auth/ForgotPassword'
import ResetPassword   from './pages/auth/ResetPassword'
import Unauthorized    from './pages/auth/Unauthorized'
import { getSocket } from './api/socket'

function AppShell() {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    const socket = getSocket()

    socket.on('fraud.detected', (alert) => {
      const id = Date.now()

      const reasonLabel =
        alert.reasons?.[0] === 'HIGH_VELOCITY'          ? '⚡ High Velocity'
        : alert.reasons?.[0] === 'DAILY_LIMIT_EXCEEDED' ? '💰 Daily Limit'
        : alert.reasons?.[0] === 'GEO_VELOCITY'         ? '🌍 Geo Velocity'
        : '🚨 Fraud'

      setToasts((prev) => [
        ...prev,
        {
          id,
          userId:     alert.userId,
          amount:     alert.amount,
          reasonLabel,
          riskScore:  alert.riskScore,
        },
      ])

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
      <Routes>
        {/* ── Public auth routes ─────────────────────────────────── */}
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-registration" element={<VerifyOTP type="registration" />} />
        <Route path="/verify-login"        element={<VerifyOTP type="login" />} />
        <Route path="/forgot-password"     element={<ForgotPassword />} />
        <Route path="/verify-reset-otp"    element={<ResetPassword />} />
        <Route path="/unauthorized"        element={<Unauthorized />} />

        {/*  NEW — Public pricing page */}
        <Route path="/pricing" element={<Pricing />} />

        {/*  NEW — Payment callback — public so Paystack can redirect here */}
        <Route path="/payment/callback" element={<PaymentCallback />} />

        {/* ── Protected routes ───────────────────────────────────── */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <>
                <Header />
                <Navbar />
                <div className="app-swipe-strip">
                  <ColorSwipeCarousel compact />
                </div>
                <Routes>
                  <Route path="/"         element={<Dashboard />}    />
                  <Route path="/checker"  element={<FraudChecker />} />
                  <Route path="/analyser" element={<LiveAnalyser />} />
                  <Route path="/heatmap"  element={<HeatmapPage />}  />
                  <Route path="/profile"  element={<Profile />}      />

                  {/* Admin only */}
                  <Route
                    path="/ingest"
                    element={
                      <ProtectedRoute roles={['admin']}>
                        <Ingest />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute roles={['admin']}>
                        <AdminPanel />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/audit"
                    element={
                      <ProtectedRoute roles={['admin']}>
                        <AuditLog />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </>
            </ProtectedRoute>
          }
        />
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
                Fraud Alert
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

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  )
}
