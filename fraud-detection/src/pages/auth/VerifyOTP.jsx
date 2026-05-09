import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function VerifyOTP({ type = 'registration' }) {
  const { verifyRegistration, verifyLogin, resendOtp } = useAuth()
  const navigate  = useNavigate()
  const location  = useLocation()
  const email     = location.state?.email || ''

  const [otp, setOtp]           = useState(['', '', '', '', '', ''])
  const [loading, setLoading]   = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError]       = useState('')
  const [success, setSuccess]   = useState('')
  const [countdown, setCountdown] = useState(60)
  const inputRefs               = useRef([])

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  // Redirect if no email in state
  useEffect(() => {
    if (!email) {
      navigate(type === 'registration' ? '/register' : '/login')
    }
  }, [email, navigate, type])

  function handleChange(index, value) {
    if (!/^\d*$/.test(value)) return 
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    setError('')

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handleKeyDown(index, e) {
    // Backspace — go back to previous input
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  function handlePaste(e) {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const newOtp = [...otp]
    pasted.split('').forEach((char, i) => { newOtp[i] = char })
    setOtp(newOtp)
    inputRefs.current[Math.min(pasted.length, 5)]?.focus()
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const code = otp.join('')
    if (code.length !== 6) {
      setError('Enter all 6 digits')
      return
    }

    setLoading(true)
    setError('')

    try {
      if (type === 'registration') {
        await verifyRegistration(email, code)
        navigate('/login', {
          state: { message: 'Account verified! You can now sign in.' }
        })
      } else {
        await verifyLogin(email, code)
        navigate('/')  // go to dashboard
      }
    } catch (err) {
      setError(err.message || 'Invalid OTP')
      setOtp(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setResending(true)
    setError('')
    setSuccess('')
    try {
      await resendOtp(email, type)
      setSuccess('New OTP sent to your email')
      setCountdown(60)
      setOtp(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } catch (err) {
      setError(err.message || 'Failed to resend OTP')
    } finally {
      setResending(false)
    }
  }

  const title = type === 'registration'
    ? 'Verify your email'
    : 'Two-factor verification'

  const subtitle = type === 'registration'
    ? 'We sent a 6-digit code to activate your account'
    : 'We sent a 6-digit code to complete your login'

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
          <div style={{ fontSize: 16, fontWeight: 700, marginTop: 8 }}>{title}</div>
          <div style={{
            fontSize: 13, color: 'var(--muted2)',
            marginTop: 6, fontFamily: 'var(--mono)',
          }}>
            {subtitle}
          </div>
          {email && (
            <div style={{
              fontSize: 13, color: 'var(--accent)',
              marginTop: 4, fontFamily: 'var(--mono)',
            }}>
              {email}
            </div>
          )}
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

          {/* Success */}
          {success && (
            <div style={{
              background: 'rgba(0,229,160,.1)',
              border: '1px solid rgba(0,229,160,.3)',
              borderRadius: 8,
              padding: '10px 14px',
              marginBottom: 20,
              fontSize: 13,
              color: 'var(--accent)',
              fontFamily: 'var(--mono)',
            }}>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* OTP inputs */}
            <div style={{
              display: 'flex',
              gap: 10,
              justifyContent: 'center',
              marginBottom: 28,
            }}>
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={el => inputRefs.current[i] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleChange(i, e.target.value)}
                  onKeyDown={e => handleKeyDown(i, e)}
                  onPaste={i === 0 ? handlePaste : undefined}
                  style={{
                    width: 48, height: 56,
                    textAlign: 'center',
                    fontSize: 22,
                    fontWeight: 700,
                    fontFamily: 'var(--mono)',
                    background: 'var(--surface2)',
                    border: `1px solid ${digit ? 'var(--accent)' : 'var(--border2)'}`,
                    borderRadius: 8,
                    color: 'var(--text)',
                    outline: 'none',
                    transition: 'border-color .2s',
                  }}
                />
              ))}
            </div>

            {/* Submit */}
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

          {/* Resend */}
          <div style={{
            textAlign: 'center',
            marginTop: 20,
            fontSize: 13,
            color: 'var(--muted2)',
            fontFamily: 'var(--mono)',
          }}>
            {countdown > 0
              ? `Resend code in ${countdown}s`
              : (
                <button
                  onClick={handleResend}
                  disabled={resending}
                  style={{
                    background: 'none', border: 'none',
                    color: 'var(--accent)', cursor: 'pointer',
                    fontSize: 13, fontFamily: 'var(--mono)',
                  }}
                >
                  {resending ? 'Sending...' : 'Resend code'}
                </button>
              )
            }
          </div>

          {/* Back link */}
          <div style={{
            textAlign: 'center',
            marginTop: 16,
            fontSize: 13,
            fontFamily: 'var(--mono)',
          }}>
            <Link
              to={type === 'registration' ? '/register' : '/login'}
              style={{ color: 'var(--muted2)', textDecoration: 'none' }}
            >
              ← Go back
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
