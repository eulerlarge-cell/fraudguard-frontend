import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Unauthorized() {
  const { user } = useAuth()
  const navigate  = useNavigate()

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{ textAlign: 'center', maxWidth: 420 }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🚫</div>
        <div style={{
          fontSize: 24, fontWeight: 800,
          marginBottom: 8, color: 'var(--danger)',
        }}>
          Access Denied
        </div>
        <div style={{
          fontSize: 13, color: 'var(--muted2)',
          fontFamily: 'var(--mono)', marginBottom: 8,
          lineHeight: 1.6,
        }}>
          You don't have permission to access this page.
        </div>
        {user && (
          <div style={{
            fontSize: 12, color: 'var(--muted)',
            fontFamily: 'var(--mono)', marginBottom: 24,
          }}>
            Your role: <span style={{ color: 'var(--accent)' }}>{user.role}</span>
          </div>
        )}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/')}
          >
            Go to Dashboard
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => navigate(-1)}
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  )
}
