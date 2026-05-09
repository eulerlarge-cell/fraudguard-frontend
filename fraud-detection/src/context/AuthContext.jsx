import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import client from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  const checkAuth = useCallback(async () => {
    try {
      const data = await client.get('/auth/me')
      setUser(data)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  const register = async (name, email, password) => {
    await client.post('/auth/register', { name, email, password })
  }

  // ✅ FIXED: removed otp and type — backend only expects { email, code }
  const verifyRegistration = async (email, code) => {
    await client.post('/otp/verify-registration', { email, code })
  }

  // ✅ FIXED: login no longer needs verify-login step, JWT set directly
  const login = async (email, password) => {
    await client.post('/auth/login', { email, password })
    await checkAuth()
  }

  // ✅ FIXED: removed — no longer needed, login issues JWT directly
  // verifyLogin is kept for backwards compat but does nothing extra
  const verifyLogin = async (email, code) => {
    await client.post('/otp/verify-login', { email, code })
    await checkAuth()
  }

  const logout = async () => {
    try {
      await client.post('/auth/logout')
    } finally {
      setUser(null)
      window.location.href = '/login'
    }
  }

  const forgotPassword = async (email) => {
    await client.post('/auth/forgot-password', { email })
  }

  // ✅ FIXED: backend expects { email, code } not { email, otp }
  const verifyResetOtp = async (email, code) => {
    const data = await client.post('/auth/verify-reset-otp', { email, code })
    return data.resetToken
  }

  // ✅ FIXED: backend expects { resetToken, newPassword } not { resetToken, password }
  const resetPassword = async (resetToken, newPassword) => {
    await client.post('/auth/reset-password', { resetToken, newPassword })
  }

  // ✅ FIXED: removed type mapping — just pass type directly
  const resendOtp = async (email, type) => {
    await client.post('/otp/resend', { email, type })
  }

  const isAdmin   = user?.role === 'admin'
  const isAnalyst = user?.role === 'analyst'
  const isViewer  = user?.role === 'viewer'

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isAdmin,
      isAnalyst,
      isViewer,
      register,
      verifyRegistration,
      login,
      verifyLogin,
      logout,
      forgotPassword,
      verifyResetOtp,
      resetPassword,
      resendOtp,
      checkAuth,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
