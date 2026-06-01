import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '' : 'http://localhost:8000')

const api = axios.create({ baseURL: BASE, timeout: 45000 })

// Attach JWT on every request
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('sm_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sm_token')
      localStorage.removeItem('sm_user')
      window.location.href = '/login'
    }
    if (!err.response) err.message = 'Cannot connect to backend. Run: uvicorn main:app --reload --port 8000'
    return Promise.reject(err)
  }
)

// Auth
export const sendOTP    = (mobile)          => api.post('/api/auth/send-otp', { mobile_number: mobile })
export const verifyOTP  = (data)            => api.post('/api/auth/verify-otp', data)
export const onboard    = (data)            => api.post('/api/auth/onboard', data)
export const getMe      = ()               => api.get('/api/auth/me')

// API 1 — AI Chat
export const sendMessage  = (message)      => api.post('/api/chat/', { message })
export const getChatHistory = (limit = 50) => api.get(`/api/chat/history?limit=${limit}`)
export const clearHistory  = ()            => api.delete('/api/chat/history')
export const getIntentLogs = ()            => api.get('/api/chat/intent-logs')

// API 2 — Gold Purchase
export const initiatePayment = (amount, note) => api.post('/api/purchase-gold/initiate', { amount, note })
export const verifyPayment   = (transaction_id, upi_ref) => api.post('/api/purchase-gold/verify-payment', { transaction_id, upi_ref })
export const getGoldPrice    = ()             => api.get('/api/purchase-gold/price')
export const getTransactions = (limit = 20)   => api.get(`/api/purchase-gold/transactions?limit=${limit}`)
// kept for backward compat
export const purchaseGold    = (amount, note) => initiatePayment(amount, note)

// Portfolio
export const getPortfolio  = ()             => api.get('/api/users/portfolio')
export const getSipCalc    = (budget)       => api.get(`/api/users/sip-calculator?monthly_budget=${budget}`)

export default api
