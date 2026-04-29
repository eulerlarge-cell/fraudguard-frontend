export default function StatCard({ label, value, sub, color }) {
  const colors = {
    green: 'var(--accent)',
    red:   'var(--danger)',
    amber: 'var(--warn)',
    blue:  'var(--blue)',
  }

  const c = colors[color] || colors.green

  return (
    <div
      className="card"
      style={{ padding: '20px', position: 'relative', overflow: 'hidden', marginBottom: 0 }}
    >
      {/* Top accent bar */}
      <div
        style={{
          position: 'absolute',
          top: 0, left: 0, right: 0,
          height: '2px',
          background: c,
        }}
      />
      <div
        style={{
          fontSize: '11px',
          fontFamily: 'var(--mono)',
          color: 'var(--muted)',
          letterSpacing: '.08em',
          textTransform: 'uppercase',
          marginBottom: '10px',
        }}
      >
        {label}
      </div>
      <div style={{ fontSize: '32px', fontWeight: 800, color: c, lineHeight: 1, marginBottom: '4px' }}>
        {value ?? '—'}
      </div>
      <div style={{ fontSize: '11px', color: 'var(--muted2)', fontFamily: 'var(--mono)' }}>
        {sub}
      </div>
    </div>
  )
}
