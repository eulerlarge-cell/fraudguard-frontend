import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate      = useNavigate()

  const [form, setForm]       = useState({ name: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  function set(key, val) {
    setForm(f => ({ ...f, [key]: val }))
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirm) {
      setError('Passwords do not match')
      return
    }

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      // Backend sends OTP to email — go to verify page
      navigate('/verify-registration', { state: { email: form.email } })
    } catch (err) {
      setError(err.message || 'Registration failed')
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
            fontSize: 13,
            color: 'var(--muted2)',
            marginTop: 6,
            fontFamily: 'var(--mono)',
          }}>
            Create your account
          </div>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: '32px' }}>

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
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* Name */}
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label>Full Name</label>
              <input
                className="input"
                type="text"
                placeholder="John Doe"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                required
              />
            </div>

            {/* Email */}
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label>Email</label>
              <input
                className="input"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label>Password</label>
              <input
                className="input"
                type="password"
                placeholder="Min 8 characters"
                value={form.password}
                onChange={e => set('password', e.target.value)}
                required
              />
            </div>

            {/* Confirm password */}
            <div className="form-group" style={{ marginBottom: 24 }}>
              <label>Confirm Password</label>
              <input
                className="input"
                type="password"
                placeholder="Repeat your password"
                value={form.confirm}
                onChange={e => set('confirm', e.target.value)}
                required
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%', padding: '12px' }}
            >
              {loading
                ? <><span className="spinner"/>Creating account...</>
                : 'Create account'
              }
            </button>
          </form>

          {/* Login link */}
          <div style={{
            textAlign: 'center',
            marginTop: 24,
            fontSize: 13,
            color: 'var(--muted2)',
            fontFamily: 'var(--mono)',
          }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
