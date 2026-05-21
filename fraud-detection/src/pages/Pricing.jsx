import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const FREE_FEATURES = [
  '10 fraud checks per day',
  'Basic dashboard',
  'Real-time fraud feed',
  'Email OTP authentication',
]

const PRO_FEATURES = [
  'Unlimited fraud checks',
  'Export CSV reports',
  'Audit log access',
  'Dashboard date filter',
  'Risk score breakdown',
  'Transaction timeline',
  'Priority support',
  'All Free features',
]

function FeatureItem({ text, included }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '8px 0',
      borderBottom: '1px solid var(--border)',
      fontSize: 13,
      fontFamily: 'var(--mono)',
    }}>
      <span style={{
        color: included ? 'var(--accent)' : 'var(--muted)',
        fontSize: 14, flexShrink: 0,
      }}>
        {included ? '✓' : '✕'}
      </span>
      <span style={{ color: included ? 'var(--text)' : 'var(--muted)' }}>
        {text}
      </span>
    </div>
  )
}

export default function Pricing() {
  const { user, isPro, initiatePayment } = useAuth()
  const navigate  = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  async function handleUpgrade() {
    if (!user) {
      navigate('/login')
      return
    }

    setLoading(true)
    setError('')

    try {
      const data = await initiatePayment('pro')

      window.location.href = data.authorizationUrl
    } catch (err) {
      setError(err.message || 'Failed to initiate payment')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      padding: '60px 20px',
    }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{
            fontSize: 11, fontFamily: 'var(--mono)',
            color: 'var(--accent)', letterSpacing: '.1em',
            textTransform: 'uppercase', marginBottom: 12,
          }}>
            Pricing
          </div>
          <div style={{
            fontSize: 36, fontWeight: 800,
            letterSpacing: '-.02em', marginBottom: 12,
          }}>
            Simple, transparent pricing
          </div>
          <div style={{
            fontSize: 14, color: 'var(--muted2)',
            fontFamily: 'var(--mono)',
          }}>
        
          </div>
        </div>

        {/* Plan cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 24,
        }}>

          {/* Free plan */}
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 32,
          }}>
            <div style={{
              fontSize: 11, fontFamily: 'var(--mono)',
              color: 'var(--muted2)', letterSpacing: '.08em',
              textTransform: 'uppercase', marginBottom: 8,
            }}>
              Free
            </div>
            <div style={{
              fontSize: 40, fontWeight: 800,
              marginBottom: 4,
            }}>
              ₦0
            </div>
            <div style={{
              fontSize: 12, fontFamily: 'var(--mono)',
              color: 'var(--muted2)', marginBottom: 28,
            }}>
              Forever free
            </div>

            {FREE_FEATURES.map(f => (
              <FeatureItem key={f} text={f} included={true} />
            ))}

            <div style={{ marginTop: 28 }}>
              {!user ? (
                <button
                  className="btn btn-ghost"
                  onClick={() => navigate('/register')}
                  style={{ width: '100%', padding: '12px' }}
                >
                  Get started free
                </button>
              ) : !isPro ? (
                <div style={{
                  textAlign: 'center',
                  padding: '12px',
                  fontFamily: 'var(--mono)',
                  fontSize: 12,
                  color: 'var(--accent)',
                  background: 'rgba(0,229,160,.08)',
                  border: '1px solid rgba(0,229,160,.2)',
                  borderRadius: 8,
                }}>
                  ✓ Your current plan
                </div>
              ) : (
                <button
                  className="btn btn-ghost"
                  style={{ width: '100%', padding: '12px', opacity: 0.5 }}
                  disabled
                >

                </button>
              )}
            </div>
          </div>

          {/* Pro plan */}
          <div style={{
            background: 'var(--surface)',
            border: '2px solid var(--accent)',
            borderRadius: 12,
            padding: 32,
            position: 'relative',
          }}>
            {/* Popular badge */}
            <div style={{
              position: 'absolute',
              top: -12, left: '50%',
              transform: 'translateX(-50%)',
              background: 'var(--accent)',
              color: '#000',
              fontSize: 10,
              fontFamily: 'var(--mono)',
              fontWeight: 700,
              padding: '4px 16px',
              borderRadius: 20,
              letterSpacing: '.06em',
            }}>
              MOST POPULAR
            </div>

            <div style={{
              fontSize: 11, fontFamily: 'var(--mono)',
              color: 'var(--accent)', letterSpacing: '.08em',
              textTransform: 'uppercase', marginBottom: 8,
            }}>
              Pro
            </div>
            <div style={{
              fontSize: 40, fontWeight: 800,
              color: 'var(--accent)', marginBottom: 4,
            }}>
              ₦5,000
            </div>
            <div style={{
              fontSize: 12, fontFamily: 'var(--mono)',
              color: 'var(--muted2)', marginBottom: 28,
            }}>
           
            </div>

            {PRO_FEATURES.map(f => (
              <FeatureItem key={f} text={f} included={true} />
            ))}

            {/* Error */}
            {error && (
              <div style={{
                marginTop: 16,
                background: 'rgba(255,69,96,.1)',
                border: '1px solid rgba(255,69,96,.3)',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: 12,
                color: 'var(--danger)',
                fontFamily: 'var(--mono)',
              }}>
                {error}
              </div>
            )}

            <div style={{ marginTop: 28 }}>
              {isPro ? (
                <div style={{
                  textAlign: 'center',
                  padding: '12px',
                  fontFamily: 'var(--mono)',
                  fontSize: 12,
                  color: 'var(--accent)',
                  background: 'rgba(0,229,160,.08)',
                  border: '1px solid rgba(0,229,160,.2)',
                  borderRadius: 8,
                }}>
                 
                  {user?.planExpiresAt && (
                    <div style={{ marginTop: 4, color: 'var(--muted2)', fontSize: 11 }}>
                      Expires {new Date(user.planExpiresAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
              ) : (
                <button
                  className="btn btn-primary"
                  onClick={handleUpgrade}
                  disabled={loading}
                  style={{ width: '100%', padding: '12px' }}
                >
                  {loading
                    ? <><span className="spinner" />Processing...</>
                    : user ? 'Upgrade to Pro' : 'Get Pro'
                  }
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mobile responsive */}
        <style>{`
          @media (max-width: 600px) {
            .pricing-grid { grid-template-columns: 1fr !important; }
          }
        `}</style>

        {/* Footer note */}
        <div style={{
          textAlign: 'center', marginTop: 32,
          fontSize: 12, fontFamily: 'var(--mono)',
          color: 'var(--muted)',
        }}>
        
        </div>
      </div>
    </div>
  )
}
