import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate   = useNavigate()

  const [form, setForm]       = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [attempts, setAttempts] = useState(0)
  const [locked,   setLocked]   = useState(false)
  const [lockTimer, setLockTimer] = useState(0)

  function set(key, val) {
    setForm(f => ({ ...f, [key]: val }))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (locked) return
    setLoading(true)
    setError('')

    try {
      await login(form.email, form.password)
      navigate('/')
    } catch (err) {
      const newAttempts = attempts + 1
      setAttempts(newAttempts)

      if (newAttempts >= 5) {
        setLocked(true)
        setError('Too many attempts. Please wait 60 seconds.')

        // Countdown timer
        let timeLeft = 60
        setLockTimer(timeLeft)
        const interval = setInterval(() => {
          timeLeft -= 1
          setLockTimer(timeLeft)
          if (timeLeft <= 0) {
            clearInterval(interval)
            setLocked(false)
            setAttempts(0)
            setError('')
            setLockTimer(0)
          }
        }, 1000)
      } else {
        setError(
          err.message === 'Too Many Requests'
            ? 'Too many login attempts. Please wait 1 minute.'
            : err.message || 'Invalid email or password'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 48, height: 48,
            background: 'var(--accent)',
            borderRadius: 12,
            display: 'inline-grid',
            placeItems: 'center',
            marginBottom: 16,
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24"
                 fill="none" stroke="#000" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"/>
              <polyline points="9 12 11 14 15 10"/>
            </svg>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-.02em' }}>
            Fraud<span style={{ color: 'var(--accent)' }}>Guard</span>
          </div>
          <div style={{
            fontSize: 13, color: 'var(--muted2)',
            marginTop: 6, fontFamily: 'var(--mono)',
          }}>
            Sign in to your account
          </div>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: '32px' }}>

          {/* Error */}
          {error && (
            <div style={{
              background: locked
                ? 'rgba(255,179,0,.1)' : 'rgba(255,69,96,.1)',
              border: `1px solid ${locked
                ? 'rgba(255,179,0,.3)' : 'rgba(255,69,96,.3)'}`,
              borderRadius: 8,
              padding: '10px 14px',
              marginBottom: 20,
              fontSize: 13,
              color: locked ? 'var(--warn)' : 'var(--danger)',
              fontFamily: 'var(--mono)',
            }}>
              {error}
              {locked && lockTimer > 0 && (
                <span style={{ marginLeft: 8, fontWeight: 700 }}>
                  ({lockTimer}s)
                </span>
              )}
            </div>
          )}

          {/* Attempts warning */}
          {attempts > 0 && attempts < 5 && !locked && (
            <div style={{
              background: 'rgba(255,179,0,.08)',
              border: '1px solid rgba(255,179,0,.2)',
              borderRadius: 8,
              padding: '8px 14px',
              marginBottom: 16,
              fontSize: 11,
              color: 'var(--warn)',
              fontFamily: 'var(--mono)',
            }}>
              {5 - attempts} attempt{5 - attempts !== 1 ? 's' : ''} remaining before lockout
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label>Email</label>
              <input
                className="input"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                disabled={locked}
                required
              />
            </div>

            {/* Password */}
            <div className="form-group" style={{ marginBottom: 8 }}>
              <label>Password</label>
              <input
                className="input"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={e => set('password', e.target.value)}
                disabled={locked}
                required
              />
            </div>

            {/* Forgot password */}
            <div style={{ textAlign: 'right', marginBottom: 24 }}>
              <Link to="/forgot-password" style={{
                fontSize: 12,
                color: 'var(--accent)',
                textDecoration: 'none',
                fontFamily: 'var(--mono)',
              }}>
                Forgot password?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || locked}
              style={{
                width: '100%',
                padding: '12px',
                opacity: locked ? .5 : 1,
              }}
            >
              {locked
                ? `Locked — wait ${lockTimer}s`
                : loading
                ? <><span className="spinner"/>Signing in...</>
                : 'Sign in'
              }
            </button>
          </form>

          {/* Register link */}
          <div style={{
            textAlign: 'center',
            marginTop: 24,
            fontSize: 13,
            color: 'var(--muted2)',
            fontFamily: 'var(--mono)',
          }}>
            No account?{' '}
            <Link to="/register" style={{
              color: 'var(--accent)', textDecoration: 'none',
            }}>
              Create one
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
