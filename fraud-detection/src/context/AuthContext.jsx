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
    const timeout = setTimeout(() => setLoading(false), 10000)
    checkAuth().finally(() => clearTimeout(timeout))
  }, [checkAuth])

  const register = async (name, email, password) => {
    await client.post('/auth/register', { name, email, password })
  }

  const verifyRegistration = async (email, code) => {
    await client.post('/otp/verify-registration', { email, code })
  }

  const login = async (email, password) => {
    await client.post('/auth/login', { email, password })
    await checkAuth()
  }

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

  const verifyResetOtp = async (email, code) => {
    const data = await client.post('/auth/verify-reset-otp', { email, code })
    return data.resetToken
  }

  const resetPassword = async (resetToken, newPassword) => {
    await client.post('/auth/reset-password', { resetToken, newPassword })
  }

  const resendOtp = async (email, type) => {
    await client.post('/otp/resend', { email, type })
  }

  const initiatePayment = async (plan) => {
    const data = await client.post('/payments/initiate', {
      email: user.email,
      plan,
    })
    return data // { authorizationUrl, reference }
  }

  const verifyPayment = async (reference) => {
    const data = await client.post('/payments/verify', { reference })
    await checkAuth() // refresh user to get updated plan
    return data
  }

  const getMyPayments = async () => {
    return client.get('/payments/my')
  }

  const isAdmin   = user?.role === 'admin'
  const isAnalyst = user?.role === 'analyst'
  const isViewer  = user?.role === 'viewer'
  const isPro     = user?.plan === 'pro' 

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isAdmin,
      isAnalyst,
      isViewer,
      isPro,             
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
      initiatePayment,  
      verifyPayment,     
      getMyPayments,      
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

