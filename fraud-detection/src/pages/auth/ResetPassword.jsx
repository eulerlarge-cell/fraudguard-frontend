import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function ResetPassword() {
  const { verifyResetOtp, resetPassword } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const email    = location.state?.email || ''

  const [step, setStep]     = useState('otp') // 'otp' | 'reset'
  const [otp, setOtp]       = useState(['', '', '', '', '', ''])
  const [resetToken, setResetToken] = useState('')
  const [form, setForm]     = useState({ password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  useEffect(() => {
    if (!email) navigate('/forgot-password')
  }, [email, navigate])

  // ── OTP input handlers ──────────────────────────────────────────────
  function handleOtpChange(index, value) {
    if (!/^\d*$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    setError('')
    if (value && index < 5) {
      document.getElementById(`reset-otp-${index + 1}`)?.focus()
    }
  }

  function handleOtpKeyDown(index, e) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`reset-otp-${index - 1}`)?.focus()
    }
  }

  function handlePaste(e) {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const newOtp = [...otp]
    pasted.split('').forEach((char, i) => { newOtp[i] = char })
    setOtp(newOtp)
  }

  // ── Step 1: Verify OTP ──────────────────────────────────────────────
  async function handleVerifyOtp(e) {
    e.preventDefault()
    const code = otp.join('')
    if (code.length !== 6) {
      setError('Enter all 6 digits')
      return
    }
    setLoading(true)
    setError('')
    try {
      const token = await verifyResetOtp(email, code)
      setResetToken(token)
      setStep('reset')
    } catch (err) {
      setError(err.message || 'Invalid OTP')
      setOtp(['', '', '', '', '', ''])
    } finally {
      setLoading(false)
    }
  }

  // ── Step 2: Reset password ──────────────────────────────────────────
  async function handleResetPassword(e) {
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
      await resetPassword(resetToken, form.password)
      navigate('/login', {
        state: { message: 'Password reset successful! Sign in with your new password.' }
      })
    } catch (err) {
      setError(err.message || 'Failed to reset password')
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
            {step === 'otp' ? 'Enter your reset code' : 'Create new password'}
          </div>
        </div>

        <div className="card" style={{ padding: '32px' }}>

          {/* Step indicator */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 24,
            justifyContent: 'center',
          }}>
            {['Verify code', 'New password'].map((label, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 24, height: 24,
                  borderRadius: '50%',
                  background: i === (step === 'otp' ? 0 : 1)
                    ? 'var(--accent)' : i < (step === 'otp' ? 0 : 1)
                    ? 'var(--accent2)' : 'var(--surface2)',
                  display: 'grid', placeItems: 'center',
                  fontSize: 11, fontWeight: 700,
                  color: i <= (step === 'otp' ? 0 : 1) ? '#000' : 'var(--muted)',
                }}>
                  {i + 1}
                </div>
                <span style={{
                  fontSize: 11,
                  fontFamily: 'var(--mono)',
                  color: i === (step === 'otp' ? 0 : 1)
                    ? 'var(--text)' : 'var(--muted)',
                }}>
                  {label}
                </span>
                {i === 0 && (
                  <div style={{
                    width: 24, height: 1,
                    background: step === 'reset'
                      ? 'var(--accent)' : 'var(--border2)',
                  }}/>
                )}
              </div>
            ))}
          </div>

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

          {/* Step 1 — OTP */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp}>
              <div style={{
                fontSize: 13, color: 'var(--muted2)',
                fontFamily: 'var(--mono)', marginBottom: 20,
                textAlign: 'center', lineHeight: 1.6,
              }}>
                Enter the 6-digit code sent to{' '}
                <span style={{ color: 'var(--accent)' }}>{email}</span>
              </div>

              <div style={{
                display: 'flex', gap: 10,
                justifyContent: 'center', marginBottom: 28,
              }}>
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    id={`reset-otp-${i}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => handleOtpKeyDown(i, e)}
                    onPaste={i === 0 ? handlePaste : undefined}
                    style={{
                      width: 48, height: 56,
                      textAlign: 'center',
                      fontSize: 22, fontWeight: 700,
                      fontFamily: 'var(--mono)',
                      background: 'var(--surface2)',
                      border: `1px solid ${digit ? 'var(--accent)' : 'var(--border2)'}`,
                      borderRadius: 8,
                      color: 'var(--text)',
                      outline: 'none',
                    }}
                  />
                ))}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || otp.join('').length !== 6}
                style={{ width: '100%', padding: '12px' }}
              >
                {loading
                  ? <><span className="spinner"/>Verifying...</>
                  : 'Verify code'
                }
              </button>
            </form>
          )}

          {/* Step 2 — New password */}
          {step === 'reset' && (
            <form onSubmit={handleResetPassword}>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label>New Password</label>
                <input
                  className="input"
                  type="password"
                  placeholder="Min 8 characters"
                  value={form.password}
                  onChange={e => {
                    setForm(f => ({ ...f, password: e.target.value }))
                    setError('')
                  }}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 24 }}>
                <label>Confirm New Password</label>
                <input
                  className="input"
                  type="password"
                  placeholder="Repeat new password"
                  value={form.confirm}
                  onChange={e => {
                    setForm(f => ({ ...f, confirm: e.target.value }))
                    setError('')
                  }}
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
                  ? <><span className="spinner"/>Resetting...</>
                  : 'Reset password'
                }
              </button>
            </form>
          )}

          {/* Back link */}
          <div style={{
            textAlign: 'center', marginTop: 20,
            fontSize: 13, fontFamily: 'var(--mono)',
          }}>
            <Link to="/login" style={{
              color: 'var(--muted2)', textDecoration: 'none',
            }}>
              ← Back to login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
