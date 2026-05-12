import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import client from '../api/client'

export default function Profile() {
  const { user, checkAuth } = useAuth()

  const [tab, setTab] = useState('profile') // 'profile' | 'password'

  // Profile form
  const [profileForm, setProfileForm] = useState({
    name:  user?.name  || '',
    email: user?.email || '',
  })

  // Password form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword:     '',
    confirmPassword: '',
  })

  const [profileLoading,  setProfileLoading]  = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [profileMsg,  setProfileMsg]  = useState({ type: '', text: '' })
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' })

  const roleBadge = {
    admin:   { label: 'ADMIN',   color: 'var(--danger)' },
    analyst: { label: 'ANALYST', color: 'var(--warn)'   },
    viewer:  { label: 'VIEWER',  color: 'var(--blue)'   },
  }

  const badge = roleBadge[user?.role] || roleBadge.viewer

  async function handleProfileSubmit(e) {
    e.preventDefault()
    setProfileLoading(true)
    setProfileMsg({ type: '', text: '' })

    try {
      await client.patch('/users/me', {
        name: profileForm.name,
      })
      await checkAuth() 
      setProfileMsg({ type: 'success', text: 'Profile updated successfully' })
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message })
    } finally {
      setProfileLoading(false)
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault()
    setPasswordMsg({ type: '', text: '' })

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Passwords do not match' })
      return
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordMsg({ type: 'error', text: 'Password must be at least 8 characters' })
      return
    }

    setPasswordLoading(true)
    try {
      await client.patch('/users/me/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword:     passwordForm.newPassword,
      })
      setPasswordMsg({ type: 'success', text: 'Password changed successfully' })
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.message })
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <div className="page-wrap">

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>
          My Profile
        </div>
        <div style={{
          fontSize: 12, fontFamily: 'var(--mono)',
          color: 'var(--muted2)',
        }}>
          Manage your account details and password
        </div>
      </div>

      <div className="two-col" style={{ alignItems: 'start' }}>

        {/* Left — avatar + info */}
        <div className="card" style={{ textAlign: 'center', padding: 28 }}>

          {/* Avatar */}
          <div style={{
            width: 80, height: 80,
            borderRadius: '50%',
            background: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 28,
            fontWeight: 800,
            color: '#000',
            margin: '0 auto 16px',
          }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          {/* Name */}
          <div style={{
            fontSize: 18, fontWeight: 700,
            marginBottom: 4,
          }}>
            {user?.name}
          </div>

          {/* Email */}
          <div style={{
            fontSize: 12, fontFamily: 'var(--mono)',
            color: 'var(--muted2)', marginBottom: 12,
          }}>
            {user?.email}
          </div>

          {/* Role badge */}
          <div style={{
            display: 'inline-block',
            fontSize: 11, fontFamily: 'var(--mono)',
            fontWeight: 700, padding: '4px 12px',
            borderRadius: 20,
            background: `${badge.color}20`,
            color: badge.color,
            border: `1px solid ${badge.color}50`,
            marginBottom: 20,
          }}>
            {badge.label}
          </div>

          {/* Account info */}
          <div style={{
            background: 'var(--surface2)',
            borderRadius: 8, padding: 14,
            textAlign: 'left',
          }}>
            {[
              { label: 'Account ID',  value: user?.id?.slice(0, 8) + '...' },
              { label: 'Status',      value: 'Active' },
              { label: 'Member since', value: user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString()
                  : '—'
              },
            ].map(item => (
              <div key={item.label} style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 8,
                fontSize: 12,
                fontFamily: 'var(--mono)',
              }}>
                <span style={{ color: 'var(--muted)' }}>{item.label}</span>
                <span style={{ color: 'var(--text)' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right — edit forms */}
        <div>

          {/* Tabs */}
          <div style={{
            display: 'flex', gap: 2,
            marginBottom: 16,
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: 4,
          }}>
            {[
              { key: 'profile',  label: 'Edit Profile'    },
              { key: 'password', label: 'Change Password'  },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                style={{
                  flex: 1,
                  padding: '8px 16px',
                  border: 'none',
                  borderRadius: 6,
                  fontSize: 13,
                  fontWeight: 600,
                  fontFamily: 'var(--sans)',
                  cursor: 'pointer',
                  background: tab === t.key
                    ? 'var(--surface2)' : 'transparent',
                  color: tab === t.key
                    ? 'var(--text)' : 'var(--muted2)',
                  transition: 'all .2s',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Edit Profile tab */}
          {tab === 'profile' && (
            <div className="card">
              <div className="card-title">
                <span className="accent">◈</span> Edit Profile
              </div>

              {profileMsg.text && (
                <div style={{
                  background: profileMsg.type === 'success'
                    ? 'rgba(0,229,160,.1)' : 'rgba(255,69,96,.1)',
                  border: `1px solid ${profileMsg.type === 'success'
                    ? 'rgba(0,229,160,.3)' : 'rgba(255,69,96,.3)'}`,
                  borderRadius: 8, padding: '10px 14px',
                  marginBottom: 16, fontSize: 13,
                  color: profileMsg.type === 'success'
                    ? 'var(--accent)' : 'var(--danger)',
                  fontFamily: 'var(--mono)',
                }}>
                  {profileMsg.text}
                </div>
              )}

              <form onSubmit={handleProfileSubmit}>
                <div className="form-group" style={{ marginBottom: 16 }}>
                  <label>Full Name</label>
                  <input
                    className="input"
                    type="text"
                    value={profileForm.name}
                    onChange={e => setProfileForm(f => ({
                      ...f, name: e.target.value
                    }))}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 24 }}>
                  <label>Email</label>
                  <input
                    className="input"
                    type="email"
                    value={profileForm.email}
                    disabled
                    style={{ opacity: .6, cursor: 'not-allowed' }}
                  />
                  <div style={{
                    fontSize: 11, color: 'var(--muted)',
                    fontFamily: 'var(--mono)', marginTop: 4,
                  }}>
                    Email cannot be changed
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={profileLoading}
                  style={{ width: '100%', padding: '11px' }}
                >
                  {profileLoading
                    ? <><span className="spinner"/>Saving...</>
                    : 'Save changes'
                  }
                </button>
              </form>
            </div>
          )}

          {/* Change Password tab */}
          {tab === 'password' && (
            <div className="card">
              <div className="card-title">
                <span className="accent">◈</span> Change Password
              </div>

              {passwordMsg.text && (
                <div style={{
                  background: passwordMsg.type === 'success'
                    ? 'rgba(0,229,160,.1)' : 'rgba(255,69,96,.1)',
                  border: `1px solid ${passwordMsg.type === 'success'
                    ? 'rgba(0,229,160,.3)' : 'rgba(255,69,96,.3)'}`,
                  borderRadius: 8, padding: '10px 14px',
                  marginBottom: 16, fontSize: 13,
                  color: passwordMsg.type === 'success'
                    ? 'var(--accent)' : 'var(--danger)',
                  fontFamily: 'var(--mono)',
                }}>
                  {passwordMsg.text}
                </div>
              )}

              <form onSubmit={handlePasswordSubmit}>
                <div className="form-group" style={{ marginBottom: 16 }}>
                  <label>Current Password</label>
                  <input
                    className="input"
                    type="password"
                    placeholder="Enter current password"
                    value={passwordForm.currentPassword}
                    onChange={e => setPasswordForm(f => ({
                      ...f, currentPassword: e.target.value
                    }))}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 16 }}>
                  <label>New Password</label>
                  <input
                    className="input"
                    type="password"
                    placeholder="Min 8 characters"
                    value={passwordForm.newPassword}
                    onChange={e => setPasswordForm(f => ({
                      ...f, newPassword: e.target.value
                    }))}
                    required
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 24 }}>
                  <label>Confirm New Password</label>
                  <input
                    className="input"
                    type="password"
                    placeholder="Repeat new password"
                    value={passwordForm.confirmPassword}
                    onChange={e => setPasswordForm(f => ({
                      ...f, confirmPassword: e.target.value
                    }))}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={passwordLoading}
                  style={{ width: '100%', padding: '11px' }}
                >
                  {passwordLoading
                    ? <><span className="spinner"/>Changing...</>
                    : 'Change password'
                  }
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
