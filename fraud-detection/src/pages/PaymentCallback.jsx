import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PaymentCallback() {
  const { verifyPayment } = useAuth()
  const navigate           = useNavigate()
  const [searchParams]     = useSearchParams()

  const [status, setStatus]   = useState('verifying') // verifying | success | failed
  const [error, setError]     = useState('')

  useEffect(() => {
    const reference = searchParams.get('reference') || searchParams.get('trxref')

    if (!reference) {
      setStatus('failed')
      setError('No payment reference found')
      return
    }

    verifyPayment(reference)
      .then(() => {
        setStatus('success')
        setTimeout(() => navigate('/pricing'), 3000)
      })
      .catch(err => {
        setStatus('failed')
        setError(err.message || 'Payment verification failed')
      })
  }, [])

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{
        width: '100%', maxWidth: 420,
        textAlign: 'center',
      }}>

        {/* Logo */}
        <div style={{ marginBottom: 32 }}>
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
        </div>

        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: 32,
        }}>

          {/* Verifying */}
          {status === 'verifying' && (
            <>
              <div style={{ marginBottom: 20 }}>
                <span className="spinner" style={{
                  width: 32, height: 32,
                  borderWidth: 3,
                }}/>
              </div>
              <div style={{
                fontSize: 18, fontWeight: 700, marginBottom: 8,
              }}>
                Verifying payment...
              </div>
              <div style={{
                fontSize: 13, color: 'var(--muted2)',
                fontFamily: 'var(--mono)',
              }}>
            
              </div>
            </>
          )}

          {/* Success */}
          {status === 'success' && (
            <>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🎉</div>
              <div style={{
                fontSize: 20, fontWeight: 800,
                color: 'var(--accent)', marginBottom: 8,
              }}>
                Payment Successful!
              </div>
              <div style={{
                fontSize: 13, color: 'var(--muted2)',
                fontFamily: 'var(--mono)', marginBottom: 24,
                lineHeight: 1.6,
              }}>
                
              </div>
              <div style={{
                background: 'rgba(0,229,160,.08)',
                border: '1px solid rgba(0,229,160,.2)',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 12,
                color: 'var(--accent)',
                fontFamily: 'var(--mono)',
                marginBottom: 20,
              }}>
        
              </div>
              <button
                className="btn btn-primary"
                onClick={() => navigate('/')}
                style={{ width: '100%', padding: '12px' }}
              >
                Go to Dashboard
              </button>
            </>
          )}

          {/* Failed */}
          {status === 'failed' && (
            <>
              <div style={{ fontSize: 48, marginBottom: 16 }}>❌</div>
              <div style={{
                fontSize: 20, fontWeight: 800,
                color: 'var(--danger)', marginBottom: 8,
              }}>
                Payment Failed
              </div>
              <div style={{
                fontSize: 13, color: 'var(--muted2)',
                fontFamily: 'var(--mono)', marginBottom: 24,
                lineHeight: 1.6,
              }}>
                {error || 'Something went wrong with your payment. Please try again.'}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  className="btn btn-ghost"
                  onClick={() => navigate('/pricing')}
                  style={{ flex: 1, padding: '12px' }}
                >
                  Try Again
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => navigate('/')}
                  style={{ flex: 1, padding: '12px' }}
                >
                  Go to Dashboard
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
