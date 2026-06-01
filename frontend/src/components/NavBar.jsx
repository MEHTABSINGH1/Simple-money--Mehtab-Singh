import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../App'

export default function NavBar() {
  const { user, logout } = useApp()
  const loc = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const links = [
    { to: '/chat',      label: 'Kuber.AI' },
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/purchase',  label: 'Gold' },
    { to: '/history',   label: 'History' },
  ]

  return (
    <>
      <nav style={{ background: '#0e1320', borderBottom: '1px solid rgba(201,168,76,0.12)', padding: '0 20px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
        {/* Logo */}
        <Link to="/chat" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#c9a84c,#9a7a32)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, color: '#0b0f1a', fontFamily: '"Syne",sans-serif', boxShadow: '0 0 14px rgba(201,168,76,0.35)' }}>K</div>
          <div>
            <span style={{ fontFamily: '"Syne",sans-serif', fontWeight: 700, fontSize: 14, color: '#f0ece3' }}>Simple Money</span>
            <span style={{ fontFamily: '"Syne",sans-serif', fontWeight: 700, fontSize: 14, background: 'linear-gradient(135deg,#e6c97a,#c9a84c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}> AI</span>
          </div>
        </Link>

        {/* Desktop links */}
        <div style={{ display: 'flex', gap: 4 }} className="hidden md:flex">
          {links.map(l => (
            <Link key={l.to} to={l.to} style={{
              padding: '6px 14px', borderRadius: 10, fontSize: 13, fontFamily: '"DM Sans",sans-serif', textDecoration: 'none',
              color: loc.pathname === l.to ? '#e6c97a' : '#6b7280',
              background: loc.pathname === l.to ? 'rgba(201,168,76,0.1)' : 'transparent',
              border: loc.pathname === l.to ? '1px solid rgba(201,168,76,0.2)' : '1px solid transparent',
              transition: 'all 0.2s',
            }}>{l.label}</Link>
          ))}
        </div>

        {/* Right */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {user && (
            <div className="hidden sm:flex" style={{ alignItems: 'center', gap: 8 }}>
              <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'rgba(201,168,76,0.15)', border: '1px solid rgba(201,168,76,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, color: '#e6c97a' }}>
                {user.full_name?.[0]?.toUpperCase()}
              </div>
              <div className="hidden lg:block">
                <p style={{ fontSize: 12, color: '#f0ece3', lineHeight: 1.2 }}>{user.full_name}</p>
                <p style={{ fontSize: 10, color: '#6b7280', textTransform: 'capitalize' }}>{user.risk_profile} investor</p>
              </div>
            </div>
          )}
          <button onClick={() => { logout(); navigate('/login') }} style={{ padding: '5px 12px', borderRadius: 8, fontSize: 11, color: '#6b7280', background: 'transparent', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', fontFamily: '"DM Sans",sans-serif' }}>Logout</button>
          <button className="md:hidden" onClick={() => setOpen(!open)} style={{ color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', fontSize: 20 }}>☰</button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            style={{ background: '#0e1320', borderBottom: '1px solid rgba(201,168,76,0.1)', padding: '8px 16px', position: 'sticky', top: 56, zIndex: 40, overflow: 'hidden' }}>
            {links.map(l => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} style={{ display: 'block', padding: '10px 12px', borderRadius: 10, fontSize: 13, color: loc.pathname === l.to ? '#e6c97a' : '#6b7280', textDecoration: 'none' }}>{l.label}</Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
