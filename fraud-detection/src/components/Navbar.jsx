import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/',         label: '⬡ Dashboard'                      },
  { to: '/checker',  label: '⊘ Fraud Checker'                   },
  { to: '/analyser', label: '⚡ Live Analyser'                   },
  { to: '/heatmap',  label: '⊕ Heatmap'                         },
  { to: '/ingest',   label: '⇪ Ingest',    adminOnly: true      },
  { to: '/admin',    label: '👤 Admin',     adminOnly: true      },
  { to: '/audit',    label: '📋 Audit Log', adminOnly: true      },
  { to: '/pricing',  label: '⭐ Pricing'                         },
]

const roleBadge = {
  admin:   { label: 'ADMIN',   color: 'var(--danger)' },
  analyst: { label: 'ANALYST', color: 'var(--warn)'   },
  viewer:  { label: 'VIEWER',  color: 'var(--blue)'   },
}

export default function Navbar() {
  const { user, logout, isAdmin, isPro } = useAuth() 
  const navigate = useNavigate()

  const badge = roleBadge[user?.role] || roleBadge.viewer

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 28px',
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      overflowX: 'auto',
    }}>

      {/* Left — nav links */}
      <div style={{ display: 'flex', gap: '2px' }}>
        {links
          .filter(l => !l.adminOnly || isAdmin)
          .map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              style={({ isActive }) => ({
                padding: '12px 18px',
                fontSize: '13px',
                fontWeight: 600,
                fontFamily: 'var(--sans)',
                color: isActive ? 'var(--accent)' : 'var(--muted2)',
                borderBottom: isActive
                  ? '2px solid var(--accent)'
                  : '2px solid transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                transition: 'all .2s',
              })}
            >
              {l.label}
            </NavLink>
          ))
        }
      </div>

      {/* Right — user info + logout */}
      {user && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '8px 0',
          flexShrink: 0,
        }}>

          {/* ✅ NEW — Pro badge */}
          {isPro && (
            <div style={{
              fontSize: 10,
              fontFamily: 'var(--mono)',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: 4,
              background: 'rgba(0,229,160,.15)',
              color: 'var(--accent)',
              border: '1px solid rgba(0,229,160,.3)',
            }}>
              PRO
            </div>
          )}

          <div
            onClick={() => navigate('/profile')}
            style={{
              fontSize: 12,
              fontFamily: 'var(--mono)',
              color: 'var(--muted2)',
              cursor: 'pointer',
              transition: 'color .2s',
            }}
            onMouseEnter={e => e.target.style.color = 'var(--accent)'}
            onMouseLeave={e => e.target.style.color = 'var(--muted2)'}
          >
            {user.name || user.email}
          </div>

          <div style={{
            fontSize: 10,
            fontFamily: 'var(--mono)',
            fontWeight: 700,
            padding: '3px 8px',
            borderRadius: 4,
            background: `${badge.color}20`,
            color: badge.color,
            border: `1px solid ${badge.color}50`,
          }}>
            {badge.label}
          </div>

          <button
            onClick={handleLogout}
            style={{
              background: 'transparent',
              border: '1px solid var(--border2)',
              borderRadius: 6,
              color: 'var(--muted2)',
              fontSize: 11,
              fontFamily: 'var(--mono)',
              padding: '4px 10px',
              cursor: 'pointer',
              transition: 'all .2s',
            }}
            onMouseEnter={e => {
              e.target.style.color = 'var(--danger)'
              e.target.style.borderColor = 'var(--danger)'
            }}
            onMouseLeave={e => {
              e.target.style.color = 'var(--muted2)'
              e.target.style.borderColor = 'var(--border2)'
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </nav>
  )
}
