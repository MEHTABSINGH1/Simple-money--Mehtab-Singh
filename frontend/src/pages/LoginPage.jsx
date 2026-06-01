import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { sendOTP } from '../services/api'
import { useApp } from '../App'
import Background from '../components/Background'

export default function LoginPage() {
  const navigate = useNavigate()
  const { setMobile } = useApp()
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = async () => {
    const n = phone.replace(/\D/g, '')
    if (n.length < 10) { toast.error('Enter valid 10-digit number'); return }
    setLoading(true)
    try {
      const r = await sendOTP(n)
      setMobile(n)
      toast.success(`OTP: ${r.data.dev_otp}`)
      navigate('/otp')
    } catch (e) { toast.error(e.message || 'Failed') }
    finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', position: 'relative' }}>
      <Background />
      <motion.div style={{ width: '100%', maxWidth: 380 }} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#c9a84c,#9a7a32)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 28, fontWeight: 700, color: '#0b0f1a', fontFamily: '"Syne",sans-serif', boxShadow: '0 0 30px rgba(201,168,76,0.4)' }}>K</div>
          <h1 style={{ fontFamily: '"Syne",sans-serif', fontSize: 24, fontWeight: 700, color: '#f0ece3', marginBottom: 4 }}>
            Simple Money <span style={{ background: 'linear-gradient(135deg,#e6c97a,#c9a84c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>AI</span>
          </h1>
          <p style={{ color: '#6b7280', fontSize: 13 }}>AI Personal Finance · Digital Gold · Tax</p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontFamily: '"Syne",sans-serif', fontSize: 18, fontWeight: 600, color: '#f0ece3', marginBottom: 4 }}>Welcome back</h2>
          <p style={{ color: '#6b7280', fontSize: 13, marginBottom: 24 }}>Enter your mobile to continue</p>

          {/* Phone input */}
          <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, marginBottom: 14, overflow: 'hidden' }}>
            <div style={{ padding: '12px 14px', borderRight: '1px solid rgba(255,255,255,0.08)', color: '#8a96a8', fontSize: 13, whiteSpace: 'nowrap' }}>🇮🇳 +91</div>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g,'').slice(0,10))}
              onKeyDown={e => e.key==='Enter' && handle()}
              placeholder="98765 43210"
              style={{ flex: 1, padding: '12px 14px', background: 'transparent', border: 'none', outline: 'none', color: '#f0ece3', fontSize: 16, fontFamily: '"DM Sans",sans-serif', letterSpacing: '0.05em' }}
            />
          </div>

          <button onClick={handle} disabled={phone.length < 10 || loading}
            className="btn-gold"
            style={{ width: '100%', padding: '13px', borderRadius: 12, fontSize: 15, fontFamily: '"Syne",sans-serif', fontWeight: 600, opacity: (phone.length < 10 || loading) ? 0.4 : 1 }}>
            {loading ? 'Sending OTP...' : 'Get OTP →'}
          </button>

          <p style={{ textAlign: 'center', color: '#374151', fontSize: 11, marginTop: 14 }}>🔒 256-bit encrypted · Bank-grade security</p>
        </div>

        {/* Demo hint */}
        <div style={{ marginTop: 16, padding: '12px 16px', borderRadius: 12, border: '1px solid rgba(201,168,76,0.15)', background: 'rgba(201,168,76,0.04)', textAlign: 'center' }}>
          <p style={{ color: '#6b7280', fontSize: 12, marginBottom: 6 }}>
            Demo number — OTP is always <strong style={{ color: '#e6c97a' }}>123456</strong>
          </p>
          <p style={{ color: '#4b5563', fontSize: 11, marginBottom: 8 }}>
            Real numbers receive OTP via SMS
          </p>
          <button onClick={() => setPhone('1234567890')}
            style={{ padding: '5px 16px', borderRadius: 8, border: '1px solid rgba(201,168,76,0.35)', background: 'rgba(201,168,76,0.08)', color: '#c9a84c', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: '"DM Sans",sans-serif', letterSpacing: '0.04em' }}>
            1234567890
          </button>
        </div>

        {/* Partners */}
        <div style={{ marginTop: 28, textAlign: 'center' }}>
          <p style={{ color: '#374151', fontSize: 11, marginBottom: 10 }}>Trusted Partners</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, color: '#4b5563', fontSize: 11 }}>
            {['SafeGold','MMTC-PAMP','HDFC Ergo'].map(p => <span key={p}>• {p}</span>)}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
