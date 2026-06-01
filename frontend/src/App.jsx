import React, { createContext, useContext, useState, useCallback } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import LoginPage      from './pages/LoginPage'
import OtpPage        from './pages/OtpPage'
import OnboardPage    from './pages/OnboardPage'
import ChatPage       from './pages/ChatPage'
import DashboardPage  from './pages/DashboardPage'
import GoldPurchasePage from './pages/GoldPurchasePage'
import SuccessPage    from './pages/SuccessPage'
import TransactionHistory from './pages/TransactionHistory'

const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sm_user')) } catch { return null }
  })
  const [mobile, setMobile]   = useState('')
  const [lastTxn, setLastTxn] = useState(null)

  const saveUser = useCallback((userData, token) => {
    setUser(userData)
    localStorage.setItem('sm_user', JSON.stringify(userData))
    if (token) localStorage.setItem('sm_token', token)
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem('sm_user')
    localStorage.removeItem('sm_token')
  }, [])

  const isAuth = !!user && !!localStorage.getItem('sm_token')

  return (
    <AppContext.Provider value={{ user, saveUser, logout, mobile, setMobile, lastTxn, setLastTxn }}>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          style: { background: '#0a1630', color: '#e2e8f0', border: '1px solid rgba(34,211,238,0.2)', fontFamily: '"DM Sans",sans-serif', fontSize: '14px' },
          success: { iconTheme: { primary: '#22d3ee', secondary: '#03050f' } },
          error:   { iconTheme: { primary: '#f87171', secondary: '#03050f' } },
        }} />
        <Routes>
          <Route path="/login"     element={<LoginPage />} />
          <Route path="/otp"       element={mobile ? <OtpPage /> : <Navigate to="/login" />} />
          <Route path="/onboard"   element={isAuth ? <OnboardPage /> : <Navigate to="/login" />} />
          <Route path="/chat"      element={isAuth ? <ChatPage /> : <Navigate to="/login" />} />
          <Route path="/dashboard" element={isAuth ? <DashboardPage /> : <Navigate to="/login" />} />
          <Route path="/purchase"  element={isAuth ? <GoldPurchasePage /> : <Navigate to="/login" />} />
          <Route path="/success"   element={isAuth ? <SuccessPage /> : <Navigate to="/login" />} />
          <Route path="/history"   element={isAuth ? <TransactionHistory /> : <Navigate to="/login" />} />
          <Route path="*"          element={<Navigate to={isAuth ? "/chat" : "/login"} />} />
        </Routes>
      </BrowserRouter>
    </AppContext.Provider>
  )
}
