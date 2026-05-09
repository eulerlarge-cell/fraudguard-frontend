import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function ForgotPassword() {
  const { forgotPassword } = useAuth()
  const navigate            = useNavigate()

  const [email, setEmail]   = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')
  const [sent, setSent]     = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await forgotPassword(email)
      setSent(true)
    } catch (err) {
      setError(err.message || 'Failed to send reset OTP')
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
            Reset your password
          </div>
        </div>

        <div className="card" style={{ padding: '32px' }}>

          {/* After email sent — show success state */}
          {sent ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>📬</div>
              <div style={{
                fontSize: 16, fontWeight: 700,
                marginBottom: 8,
              }}>
                Check your email
              </div>
              <div style={{
                fontSize: 13, color: 'var(--muted2)',
                fontFamily: 'var(--mono)', marginBottom: 24,
                lineHeight: 1.6,
              }}>
                We sent a 6-digit reset code to{' '}
                <span style={{ color: 'var(--accent)' }}>{email}</span>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => navigate('/verify-reset-otp', { state: { email } })}
                style={{ width: '100%', padding: '12px' }}
              >
                Enter reset code
              </button>
              <div style={{
                marginTop: 16, fontSize: 13,
                color: 'var(--muted2)', fontFamily: 'var(--mono)',
              }}>
                <button
                  onClick={() => { setSent(false); setEmail('') }}
                  style={{
                    background: 'none', border: 'none',
                    color: 'var(--accent)', cursor: 'pointer',
                    fontSize: 13, fontFamily: 'var(--mono)',
                  }}
                >
                  Try a different email
                </button>
              </div>
            </div>
          ) : (
            <>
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

              <div style={{
                fontSize: 13, color: 'var(--muted2)',
                fontFamily: 'var(--mono)', marginBottom: 20,
                lineHeight: 1.6,
              }}>
                Enter your email and we will send you a code to reset your password.
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-group" style={{ marginBottom: 24 }}>
                  <label>Email</label>
                  <input
                    className="input"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setError('') }}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                  style={{ width: '100%', padding: '12px' }}
                >
                  {loading
                    ? <><span className="spinner"/>Sending code...</>
                    : 'Send reset code'
                  }
                </button>
              </form>

              <div style={{
                textAlign: 'center', marginTop: 24,
                fontSize: 13, color: 'var(--muted2)',
                fontFamily: 'var(--mono)',
              }}>
                <Link to="/login" style={{
                  color: 'var(--muted2)', textDecoration: 'none',
                }}>
                  ← Back to login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
