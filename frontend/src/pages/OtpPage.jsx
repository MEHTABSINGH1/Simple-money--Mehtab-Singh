import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { verifyOTP } from '../services/api'
import { useApp } from '../App'
import Background from '../components/Background'

export default function OtpPage() {
  const navigate = useNavigate()
  const { mobile, saveUser } = useApp()
  const [otp, setOtp] = useState(['','','','','',''])
  const [loading, setLoading] = useState(false)
  const refs = Array.from({length:6}, () => useRef(null))

  useEffect(() => { refs[0].current?.focus() }, [])

  const handleChange = (i, val) => {
    if (!/^\d*$/.test(val)) return
    const next = [...otp]; next[i] = val.slice(-1); setOtp(next)
    if (val && i < 5) refs[i+1].current?.focus()
    if (next.every(d=>d)) verify(next.join(''))
  }
  const handleKey = (i, e) => {
    if (e.key==='Backspace' && !otp[i] && i>0) refs[i-1].current?.focus()
  }
  const verify = async (code) => {
    setLoading(true)
    try {
      const r = await verifyOTP({ mobile_number: mobile, otp: code })
      saveUser(r.data.user, r.data.access_token)
      toast.success('Logged in!')
      navigate(r.data.is_new_user ? '/onboard' : '/chat')
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Invalid OTP')
      setOtp(['','','','','','']); refs[0].current?.focus()
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:20, position:'relative' }}>
      <Background/>
      <motion.div style={{ width:'100%', maxWidth:360 }} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}>

        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ width:56, height:56, borderRadius:'50%', background:'linear-gradient(135deg,#c9a84c,#9a7a32)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px', fontSize:22, fontWeight:700, color:'#0b0f1a', fontFamily:'"Syne",sans-serif', boxShadow:'0 0 24px rgba(201,168,76,0.4)' }}>K</div>
          <h2 style={{ fontFamily:'"Syne",sans-serif', fontSize:20, fontWeight:700, color:'#f0ece3', marginBottom:4 }}>Enter OTP</h2>
          <p style={{ color:'#6b7280', fontSize:13 }}>Sent to <span style={{ color:'#e6c97a' }}>+91 {mobile}</span></p>
        </div>

        <div className="card" style={{ padding:28 }}>
          <div style={{ display:'flex', justifyContent:'center', gap:8, marginBottom:24 }}>
            {otp.map((d,i) => (
              <input key={i} ref={refs[i]} type="text" maxLength={1} value={d}
                onChange={e => handleChange(i, e.target.value)}
                onKeyDown={e => handleKey(i, e)}
                style={{ width:46, height:52, textAlign:'center', fontSize:22, fontWeight:700, fontFamily:'"Syne",sans-serif', background: d?'rgba(201,168,76,0.1)':'rgba(255,255,255,0.04)', border:`1px solid ${d?'rgba(201,168,76,0.5)':'rgba(255,255,255,0.1)'}`, borderRadius:12, color: d?'#e6c97a':'#f0ece3', outline:'none', transition:'all 0.2s' }}
              />
            ))}
          </div>

          <button className="btn-gold" disabled={otp.join('').length < 6 || loading} onClick={() => verify(otp.join(''))}
            style={{ width:'100%', padding:13, borderRadius:12, fontSize:15, fontFamily:'"Syne",sans-serif', opacity:otp.join('').length<6?0.4:1 }}>
            {loading ? 'Verifying...' : 'Verify & Continue →'}
          </button>
          <p style={{ textAlign:'center', color:'#374151', fontSize:11, marginTop:12 }}>
            Dev mode OTP: <strong style={{ color:'#e6c97a', fontFamily:'"JetBrains Mono",monospace' }}>123456</strong>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
