import { useState, useEffect, useRef } from 'react'
import client from '../api/client'
import { getSocket } from '../api/socket'

const MAX_NOTIFICATIONS = 20

export default function Header() {
  const [status, setStatus]           = useState('connecting...')
  const [ok, setOk]                   = useState(false)
  const [liveCount, setLiveCount]     = useState(0)          
  const [notifications, setNotifications] = useState([])    
  const [bellOpen, setBellOpen]       = useState(false)    
  const [unread, setUnread]           = useState(0)      
  const bellRef                       = useRef(null)

  useEffect(() => {
    client.get('/fraud/stats')
      .then(() => {
        setStatus('ok · connected · kafka disabled')
        setOk(true)
      })
      .catch(() => {
        setStatus('API unreachable')
        setOk(false)
      })
  }, [])

  useEffect(() => {
    const socket = getSocket()

    socket.on('fraud.detected', (alert) => {
  
      setLiveCount(c => c + 1)

      setNotifications(prev => {
        const next = [
          {
            id:        Date.now(),
            userId:    alert.userId,
            amount:    alert.amount,
            reason:    alert.reasons?.[0] || 'FRAUD',
            riskScore: alert.riskScore,
            merchant:  alert.merchant,
            time:      new Date(),
            read:      false,
          },
          ...prev,
        ].slice(0, MAX_NOTIFICATIONS)
        return next
      })

      setBellOpen(open => {
        if (!open) setUnread(u => u + 1)
        return open
      })
    })

    return () => socket.off('fraud.detected')
  }, [])

  useEffect(() => {
    function handleClick(e) {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function openBell() {
    setBellOpen(o => !o)
    setUnread(0)
    // mark all as read
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  function clearAll() {
    setNotifications([])
    setUnread(0)
  }

  const reasonColor = {
    HIGH_VELOCITY:        'var(--danger)',
    DAILY_LIMIT_EXCEEDED: 'var(--warn)',
    GEO_VELOCITY:         'var(--blue)',
  }

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 28px',
      background: 'rgba(15,10,30,.92)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border)',
    }}>

      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: 34, height: 34,
          background: 'linear-gradient(135deg, var(--purple), var(--blue))',
          borderRadius: '8px',
          display: 'grid', placeItems: 'center',
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
               stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.35C17.25 22.15 21 17.25 21 12V7L12 2z"/>
            <polyline points="9 12 11 14 15 10"/>
          </svg>
        </div>
        <span style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-.02em' }}>
          Fraud<span style={{ color: 'var(--accent)' }}>Guard</span>
        </span>
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>

        {/* ✅ Live fraud counter */}
        {liveCount > 0 && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontFamily: 'var(--mono)',
            fontSize: 11,
            color: 'var(--danger)',
            background: 'rgba(255,69,96,.1)',
            border: '1px solid rgba(255,69,96,.3)',
            borderRadius: 6,
            padding: '4px 10px',
          }}>
            <div style={{
              width: 6, height: 6,
              borderRadius: '50%',
              background: 'var(--danger)',
              animation: 'pulse 1s infinite',
            }}/>
            {liveCount} live alert{liveCount !== 1 ? 's' : ''}
          </div>
        )}

        {/* ✅ Notification bell */}
        <div ref={bellRef} style={{ position: 'relative' }}>
          <button
            onClick={openBell}
            style={{
              background: 'transparent',
              border: '1px solid var(--border2)',
              borderRadius: 8,
              width: 36, height: 36,
              display: 'grid', placeItems: 'center',
              cursor: 'pointer',
              position: 'relative',
              color: bellOpen ? 'var(--accent)' : 'var(--muted2)',
              transition: 'all .2s',
            }}
          >
            {/* Bell icon */}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>

            {/* Unread badge */}
            {unread > 0 && (
              <div style={{
                position: 'absolute',
                top: -4, right: -4,
                width: 16, height: 16,
                borderRadius: '50%',
                background: 'var(--danger)',
                display: 'grid', placeItems: 'center',
                fontSize: 9,
                fontWeight: 700,
                color: '#fff',
                fontFamily: 'var(--mono)',
              }}>
                {unread > 9 ? '9+' : unread}
              </div>
            )}
          </button>

          {/* Dropdown */}
          {bellOpen && (
            <div style={{
              position: 'absolute',
              top: 44, right: 0,
              width: 320,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              boxShadow: '0 8px 32px rgba(0,0,0,.5)',
              zIndex: 200,
              overflow: 'hidden',
            }}>
              {/* Dropdown header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                borderBottom: '1px solid var(--border)',
              }}>
                <span style={{
                  fontSize: 12, fontWeight: 700,
                  fontFamily: 'var(--mono)',
                }}>
                  Fraud Alerts
                </span>
                {notifications.length > 0 && (
                  <button
                    onClick={clearAll}
                    style={{
                      background: 'none', border: 'none',
                      color: 'var(--muted2)', fontSize: 11,
                      fontFamily: 'var(--mono)', cursor: 'pointer',
                    }}
                  >
                    Clear all
                  </button>
                )}
              </div>

              {/* Notification list */}
              <div style={{ maxHeight: 360, overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div style={{
                    padding: '32px 16px',
                    textAlign: 'center',
                    fontSize: 12,
                    fontFamily: 'var(--mono)',
                    color: 'var(--muted)',
                  }}>
                    No alerts yet
                  </div>
                ) : (
                  notifications.map(n => (
                    <div
                      key={n.id}
                      style={{
                        padding: '10px 16px',
                        borderBottom: '1px solid var(--border)',
                        background: n.read ? 'transparent' : 'rgba(255,69,96,.04)',
                        transition: 'background .2s',
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: 4,
                      }}>
                        <span style={{
                          fontSize: 11, fontWeight: 700,
                          color: reasonColor[n.reason] || 'var(--danger)',
                          fontFamily: 'var(--mono)',
                        }}>
                          {n.reason}
                        </span>
                        <span style={{
                          fontSize: 10,
                          color: 'var(--muted)',
                          fontFamily: 'var(--mono)',
                        }}>
                          {n.time.toLocaleTimeString('en-GB', {
                            hour: '2-digit', minute: '2-digit', second: '2-digit',
                          })}
                        </span>
                      </div>
                      <div style={{
                        fontSize: 11, fontFamily: 'var(--mono)',
                        color: 'var(--muted2)', marginBottom: 2,
                      }}>
                        {n.userId} · {n.merchant}
                      </div>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 11, fontFamily: 'var(--mono)',
                      }}>
                        <span style={{ color: 'var(--warn)' }}>
                          ${parseFloat(n.amount).toLocaleString()}
                        </span>
                        <span style={{ color: 'var(--muted)' }}>
                          risk {parseFloat(n.riskScore).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Status indicator */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--muted2)',
        }}>
          <div className="dot" style={{
            background: ok ? 'var(--accent)' : 'var(--danger)',
            boxShadow: ok ? '0 0 8px var(--accent)' : 'none',
          }}/>
          {status}
        </div>
      </div>
    </header>
  )
}


