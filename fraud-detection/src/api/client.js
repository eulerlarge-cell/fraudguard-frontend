import axios from 'axios'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

let isRefreshing = false
let failedQueue  = []

const processQueue = (error) => {
  failedQueue.forEach(prom => {
    if (error) prom.reject(error)
    else        prom.resolve()
  })
  failedQueue = []
}

// ✅ These endpoints never trigger the refresh/retry logic
const NO_RETRY_URLS = [
  '/auth/register',
  '/auth/login',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/verify-reset-otp',
  '/auth/reset-password',
  '/otp/verify-registration',
  '/otp/verify-login',
  '/otp/resend',
]

client.interceptors.response.use(
  res => res.data,
  async error => {
    const originalRequest = error.config
    const url = originalRequest.url || ''

    if (NO_RETRY_URLS.some(u => url.includes(u))) {
      return Promise.reject(new Error(
        error.response?.data?.message || error.message || 'Request failed'
      ))
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then(() => client(originalRequest))
          .catch(err => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        await client.post('/auth/refresh')
        processQueue(null)
        return client(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError)
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    const msg = error.response?.data?.message || error.message || 'Request failed'
    return Promise.reject(new Error(msg))
  }
)

export default client
