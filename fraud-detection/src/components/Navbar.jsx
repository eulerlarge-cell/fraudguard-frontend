import { NavLink } from 'react-router-dom'

const links = [
  { to: '/',         label: '⬡ Dashboard'    },
  { to: '/checker',  label: '⊘ Fraud Checker' },
  { to: '/analyser', label: '⚡ Live Analyser' },
  { to: '/heatmap',  label: '⊕ Heatmap'       },
  { to: '/ingest',   label: '⇪ Ingest'         },
]

export default function Navbar() {
  return (
    <nav style={{
      display: 'flex',
      gap: '2px',
      padding: '0 28px',
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      overflowX: 'auto',
    }}>
      {links.map(l => (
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
            borderBottom: isActive ? '2px solid var(--accent)' : '2px solid transparent',
            textDecoration: 'none',
            whiteSpace: 'nowrap',
            transition: 'all .2s',
          })}
        >
          {l.label}
        </NavLink>
      ))}
    </nav>
  )
}
