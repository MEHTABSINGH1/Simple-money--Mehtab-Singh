import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { getGoldPrice, initiatePayment, verifyPayment } from '../services/api'
import { useApp } from '../App'
import NavBar from '../components/NavBar'
import Background from '../components/Background'

const QUICK = [100, 500, 1000, 2000, 5000, 10000]
const UPI_APPS = [
  { name: 'PhonePe', color: '#5f259f', icon: '📱' },
  { name: 'Google Pay', color: '#1a73e8', icon: '🔵' },
  { name: 'Paytm', color: '#00baf2', icon: '💙' },
  { name: 'BHIM', color: '#006eb0', icon: '🏛' },
]

export default function GoldPurchasePage() {
  const navigate   = useNavigate()
  const location   = useLocation()
  const { setLastTxn } = useApp()

  const [amount, setAmt]     = useState(location.state?.amount || 1000)
  const [priceInfo, setPrice] = useState(null)
  const [step, setStep]      = useState('input')          // input | confirm | payment | verify
  const [pendingTxn, setPending] = useState(null)
  const [utrInput, setUtr]   = useState('')
  const [loading, setLoading] = useState(false)
  const [timer, setTimer]    = useState(300)              // 5-min countdown
  const timerRef             = useRef(null)

  useEffect(() => {
    getGoldPrice().then(r => setPrice(r.data)).catch(() => {})
  }, [])

  // Countdown when on payment step
  useEffect(() => {
    if (step === 'payment') {
      setTimer(300)
      timerRef.current = setInterval(() => {
        setTimer(t => {
          if (t <= 1) { clearInterval(timerRef.current); setStep('input'); toast.error('Payment timed out'); return 0 }
          return t - 1
        })
      }, 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [step])

  const goldPrice = priceInfo?.price_per_gram || 9500
  const goldQty   = (amount / goldPrice).toFixed(6)
  const isValid   = amount >= 100

  const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`

  const handleInitiate = async () => {
    setLoading(true)
    try {
      const r = await initiatePayment(amount)
      setPending(r.data)
      setStep('payment')
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to initiate payment')
    } finally { setLoading(false) }
  }

  const handleVerify = async () => {
    const utr = utrInput.trim()
    if (utr.length < 10) { toast.error('Enter valid UTR / transaction ID (min 10 chars)'); return }
    setLoading(true)
    try {
      const r = await verifyPayment(pendingTxn.transaction_id, utr)
      setLastTxn(r.data)
      toast.success('Payment verified! Gold credited.')
      navigate('/success')
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Verification failed')
    } finally { setLoading(false) }
  }

  const openUpiApp = (appName) => {
    if (!pendingTxn) return
    window.location.href = pendingTxn.upi_link
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Background /><NavBar />
      <div style={{ flex: 1, maxWidth: 680, margin: '0 auto', width: '100%', padding: '20px 16px' }}>

        <button onClick={() => step === 'input' ? navigate(-1) : setStep(step === 'payment' ? 'confirm' : step === 'verify' ? 'payment' : 'input')}
          style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontFamily: '"DM Sans",sans-serif', marginBottom: 20 }}>
          ← Back
        </button>

        {/* Gold header */}
        <div style={{ background: 'linear-gradient(135deg,#0f1929,#161d2e)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 20, padding: '18px 20px', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 46, height: 46, borderRadius: 13, background: 'linear-gradient(135deg,#c9a84c,#9a7a32)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, boxShadow: '0 0 18px rgba(201,168,76,0.35)' }}>🥇</div>
              <div>
                <p style={{ fontFamily: '"Syne",sans-serif', fontSize: 16, fontWeight: 700, color: '#f0ece3' }}>Digital Gold</p>
                <p style={{ fontSize: 11, color: '#c9a84c' }}>24K 999.9 Pure · MMTC-PAMP Insured</p>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontFamily: '"Syne",sans-serif', fontSize: 19, fontWeight: 700, color: '#f0ece3' }}>₹{goldPrice.toLocaleString()}/g</p>
              <p style={{ fontSize: 11, color: '#00c896' }}>▲ {priceInfo?.day_change_percent || 0.21}% today</p>
            </div>
          </div>

          {priceInfo?.price_history_7d && (
            <svg viewBox="0 0 300 44" style={{ width: '100%', height: 44, marginBottom: 10 }} preserveAspectRatio="none">
              <defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c9a84c" stopOpacity="0.18"/><stop offset="100%" stopColor="#c9a84c" stopOpacity="0"/></linearGradient></defs>
              {(() => {
                const pts = priceInfo.price_history_7d
                const mn = Math.min(...pts.map(p => p.price)), mx = Math.max(...pts.map(p => p.price))
                const coords = pts.map((p, i) => `${(i / (pts.length - 1)) * 300},${44 - ((p.price - mn) / (mx - mn || 1)) * 38 - 3}`)
                return <>
                  <polyline points={`${coords.join(' ')} 300,44 0,44`} fill="url(#gg)" />
                  <polyline points={coords.join(' ')} fill="none" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="300" cy={parseFloat(coords[coords.length - 1].split(',')[1])} r="3" fill="#c9a84c" />
                </>
              })()}
            </svg>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 7 }}>
            {[['1W', '+1.2%'], ['1M', '+2.8%'], ['1Y', `+${priceInfo?.year_change_percent || 15.2}%`]].map(([l, v]) => (
              <div key={l} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '7px', textAlign: 'center' }}>
                <p style={{ color: '#00c896', fontWeight: 600, fontSize: 12 }}>{v}</p>
                <p style={{ color: '#6b7280', fontSize: 10 }}>{l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Trust badges */}
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginBottom: 14 }}>
          {['SafeGold Partner', 'Zero Commission', 'HDFC Ergo Insured', 'UPI Secured'].map(b => (
            <span key={b} style={{ fontSize: 10, padding: '3px 10px', borderRadius: 20, background: 'rgba(0,200,150,0.06)', border: '1px solid rgba(0,200,150,0.15)', color: '#00c896' }}>✓ {b}</span>
          ))}
        </div>

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
          {['Amount', 'Review', 'Pay via UPI', 'Verify'].map((s, i) => {
            const stepIdx = ['input', 'confirm', 'payment', 'verify'].indexOf(step)
            const active = i === stepIdx, done = i < stepIdx
            return (
              <React.Fragment key={s}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, background: done ? '#00c896' : active ? 'rgba(201,168,76,0.9)' : 'rgba(255,255,255,0.06)', color: done || active ? '#0b0f1a' : '#6b7280', border: active ? '2px solid #c9a84c' : 'none', transition: 'all 0.3s' }}>
                    {done ? '✓' : i + 1}
                  </div>
                  <span style={{ fontSize: 10, color: active ? '#e6c97a' : done ? '#00c896' : '#6b7280', display: i > 1 ? 'none' : 'block' }}>{s}</span>
                </div>
                {i < 3 && <div style={{ flex: 1, height: 1, background: done ? '#00c896' : 'rgba(255,255,255,0.06)', transition: 'all 0.3s' }} />}
              </React.Fragment>
            )
          })}
        </div>

        <AnimatePresence mode="wait">

          {/* STEP 1 — Amount */}
          {step === 'input' && (
            <motion.div key="input" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="card" style={{ padding: 20 }}>
              <p style={{ fontSize: 13, color: '#8a96a8', marginBottom: 14 }}>Buy 24K Digital Gold — starts from ₹100</p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <button onClick={() => setAmt(Math.max(100, amount - 100))} style={{ width: 40, height: 40, borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#8a96a8', fontSize: 20, cursor: 'pointer', flexShrink: 0 }}>−</button>
                <div style={{ flex: 1, position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#c9a84c', fontFamily: '"Syne",sans-serif', fontWeight: 700, fontSize: 18 }}>₹</span>
                  <input type="number" value={amount} onChange={e => setAmt(Math.max(0, parseInt(e.target.value) || 0))}
                    className="sm-input"
                    style={{ width: '100%', padding: '12px 14px 12px 34px', fontSize: 22, fontWeight: 700, fontFamily: '"Syne",sans-serif', textAlign: 'center' }}
                  />
                </div>
                <button onClick={() => setAmt(amount + 500)} style={{ width: 40, height: 40, borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: '#8a96a8', fontSize: 20, cursor: 'pointer', flexShrink: 0 }}>+</button>
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
                {QUICK.map(a => (
                  <button key={a} onClick={() => setAmt(a)}
                    style={{ padding: '5px 12px', borderRadius: 20, fontSize: 12, cursor: 'pointer', fontFamily: '"DM Sans",sans-serif', border: '1px solid', transition: 'all 0.2s', background: amount === a ? 'rgba(201,168,76,0.12)' : 'transparent', color: amount === a ? '#e6c97a' : '#6b7280', borderColor: amount === a ? 'rgba(201,168,76,0.4)' : 'rgba(255,255,255,0.08)' }}>
                    ₹{a.toLocaleString()}
                  </button>
                ))}
              </div>

              <div style={{ background: 'rgba(201,168,76,0.05)', border: '1px solid rgba(201,168,76,0.15)', borderRadius: 14, padding: '14px 16px', marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: 11, color: '#8a96a8' }}>You receive</p>
                  <p style={{ fontFamily: '"Syne",sans-serif', fontSize: 22, fontWeight: 700, color: '#e6c97a', marginTop: 2 }}>{goldQty}g</p>
                  <p style={{ fontSize: 10, color: '#6b7280' }}>24K 999.9 Pure Gold</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 11, color: '#8a96a8' }}>Live price</p>
                  <p style={{ fontSize: 14, color: '#c9a84c', fontWeight: 600 }}>₹{goldPrice.toLocaleString()}/g</p>
                  <p style={{ fontSize: 10, color: '#374151' }}>Zero making charges</p>
                </div>
              </div>

              {!isValid && amount > 0 && <p style={{ color: '#ff4d6d', fontSize: 11, marginBottom: 10 }}>Minimum investment is ₹100</p>}

              <button className="btn-gold" disabled={!isValid} onClick={() => setStep('confirm')}
                style={{ width: '100%', padding: 14, borderRadius: 14, fontSize: 15, fontFamily: '"Syne",sans-serif', opacity: isValid ? 1 : 0.4 }}>
                Review Order →
              </button>
            </motion.div>
          )}

          {/* STEP 2 — Confirm */}
          {step === 'confirm' && (
            <motion.div key="confirm" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="card" style={{ padding: 20 }}>
              <p style={{ fontFamily: '"Syne",sans-serif', fontSize: 17, fontWeight: 700, color: '#f0ece3', marginBottom: 16 }}>Review Order</p>
              {[
                { k: 'Amount', v: `₹${amount.toLocaleString()}`, hi: true },
                { k: 'Gold Price', v: `₹${goldPrice.toLocaleString()}/gram` },
                { k: 'Quantity', v: `${goldQty}g (24K 999.9)` },
                { k: 'Making Charges', v: 'ZERO', green: true },
                { k: 'Payment Method', v: 'UPI', gold: true },
                { k: 'Delivery', v: 'Instant Digital Credit' },
                { k: 'Storage', v: 'MMTC-PAMP Insured Vault' },
              ].map((r, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ fontSize: 13, color: '#8a96a8' }}>{r.k}</span>
                  <span style={{ fontSize: 13, fontWeight: r.hi ? 700 : 500, color: r.hi ? '#f0ece3' : r.green ? '#00c896' : r.gold ? '#e6c97a' : '#e0dbd0' }}>{r.v}</span>
                </div>
              ))}
              <button className="btn-gold" onClick={handleInitiate} disabled={loading}
                style={{ width: '100%', padding: 14, borderRadius: 14, fontSize: 15, marginTop: 16, fontFamily: '"Syne",sans-serif' }}>
                {loading ? 'Generating Payment...' : `Pay ₹${amount.toLocaleString()} via UPI →`}
              </button>
              <p style={{ textAlign: 'center', fontSize: 10, color: '#374151', marginTop: 8 }}>SSL secured · 256-bit encrypted · RBI compliant</p>
            </motion.div>
          )}

          {/* STEP 3 — UPI Payment */}
          {step === 'payment' && pendingTxn && (
            <motion.div key="payment" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card" style={{ padding: 20 }}>

              {/* Timer */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <p style={{ fontFamily: '"Syne",sans-serif', fontSize: 16, fontWeight: 700, color: '#f0ece3' }}>Pay via UPI</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 20, background: timer < 60 ? 'rgba(255,77,109,0.1)' : 'rgba(0,200,150,0.08)', border: `1px solid ${timer < 60 ? 'rgba(255,77,109,0.3)' : 'rgba(0,200,150,0.2)'}` }}>
                  <span style={{ fontSize: 10, color: timer < 60 ? '#ff4d6d' : '#00c896' }}>⏱ Expires in</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: timer < 60 ? '#ff4d6d' : '#00c896', fontFamily: '"JetBrains Mono",monospace' }}>{fmt(timer)}</span>
                </div>
              </div>

              {/* Amount to pay */}
              <div style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 14, padding: '14px 16px', marginBottom: 16, textAlign: 'center' }}>
                <p style={{ fontSize: 11, color: '#8a96a8', marginBottom: 4 }}>Pay exactly</p>
                <p style={{ fontFamily: '"Syne",sans-serif', fontSize: 32, fontWeight: 700, color: '#e6c97a' }}>₹{pendingTxn.amount.toLocaleString()}</p>
                <p style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>For {pendingTxn.gold_quantity}g of 24K Digital Gold</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
                {/* QR Code */}
                <div style={{ background: 'white', borderRadius: 14, padding: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <img src={pendingTxn.qr_url} alt="UPI QR Code" style={{ width: '100%', maxWidth: 160, borderRadius: 8 }} />
                  <p style={{ fontSize: 10, color: '#374151', textAlign: 'center' }}>Scan with any UPI app</p>
                </div>

                {/* UPI Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: '10px 12px' }}>
                    <p style={{ fontSize: 10, color: '#6b7280', marginBottom: 3 }}>UPI ID</p>
                    <p style={{ fontSize: 12, fontWeight: 600, color: '#e6c97a', fontFamily: '"JetBrains Mono",monospace', wordBreak: 'break-all' }}>{pendingTxn.upi_id}</p>
                    <button onClick={() => { navigator.clipboard?.writeText(pendingTxn.upi_id); toast.success('UPI ID copied!') }}
                      style={{ marginTop: 6, fontSize: 10, color: '#6b7280', background: 'none', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, padding: '2px 8px', cursor: 'pointer' }}>Copy</button>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: '10px 12px' }}>
                    <p style={{ fontSize: 10, color: '#6b7280', marginBottom: 3 }}>Txn Reference</p>
                    <p style={{ fontSize: 10, color: '#8a96a8', fontFamily: '"JetBrains Mono",monospace' }}>{pendingTxn.transaction_id}</p>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: '10px 12px' }}>
                    <p style={{ fontSize: 10, color: '#6b7280', marginBottom: 3 }}>Amount</p>
                    <p style={{ fontSize: 16, fontWeight: 700, color: '#f0ece3' }}>₹{pendingTxn.amount.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* UPI App buttons */}
              <p style={{ fontSize: 11, color: '#6b7280', marginBottom: 8 }}>Or open directly in UPI app:</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 16 }}>
                {UPI_APPS.map(app => (
                  <button key={app.name} onClick={() => openUpiApp(app.name)}
                    style={{ padding: '8px 4px', borderRadius: 12, border: `1px solid ${app.color}22`, background: `${app.color}11`, color: '#e0dbd0', fontSize: 10, cursor: 'pointer', textAlign: 'center', fontFamily: '"DM Sans",sans-serif' }}>
                    <div style={{ fontSize: 18, marginBottom: 2 }}>{app.icon}</div>
                    {app.name}
                  </button>
                ))}
              </div>

              <button className="btn-gold" onClick={() => setStep('verify')}
                style={{ width: '100%', padding: 13, borderRadius: 14, fontSize: 14, fontFamily: '"Syne",sans-serif' }}>
                I've Paid — Enter UTR →
              </button>
              <p style={{ textAlign: 'center', fontSize: 10, color: '#374151', marginTop: 8 }}>
                After paying, you'll get a UTR/transaction ID from your UPI app
              </p>
            </motion.div>
          )}

          {/* STEP 4 — Verify UTR */}
          {step === 'verify' && pendingTxn && (
            <motion.div key="verify" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card" style={{ padding: 20 }}>
              <p style={{ fontFamily: '"Syne",sans-serif', fontSize: 17, fontWeight: 700, color: '#f0ece3', marginBottom: 6 }}>Confirm Payment</p>
              <p style={{ fontSize: 12, color: '#8a96a8', marginBottom: 20 }}>Enter the UTR / reference number from your UPI app to verify your payment of <strong style={{ color: '#e6c97a' }}>₹{pendingTxn.amount.toLocaleString()}</strong></p>

              {/* How to find UTR guide */}
              <div style={{ background: 'rgba(0,200,150,0.04)', border: '1px solid rgba(0,200,150,0.12)', borderRadius: 12, padding: '12px 14px', marginBottom: 16 }}>
                <p style={{ fontSize: 11, color: '#00c896', fontWeight: 600, marginBottom: 6 }}>How to find UTR?</p>
                {['Open your UPI app → Transactions', 'Find this payment of ₹' + pendingTxn.amount.toLocaleString(), 'Copy the 12-digit UTR/Ref number'].map((s, i) => (
                  <p key={i} style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>
                    <span style={{ color: '#00c896', marginRight: 6 }}>{i + 1}.</span>{s}
                  </p>
                ))}
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, color: '#8a96a8', display: 'block', marginBottom: 6 }}>UTR / Transaction Reference Number</label>
                <input
                  value={utrInput}
                  onChange={e => setUtr(e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase())}
                  placeholder="e.g. 426110372781"
                  className="sm-input"
                  style={{ width: '100%', padding: '13px 16px', fontSize: 15, fontFamily: '"JetBrains Mono",monospace', letterSpacing: '0.08em' }}
                />
                <p style={{ fontSize: 10, color: '#374151', marginTop: 4 }}>10-22 alphanumeric characters (no spaces)</p>
              </div>

              {/* Summary */}
              <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: '12px 14px', marginBottom: 16 }}>
                {[
                  { k: 'Paid To', v: pendingTxn.upi_id },
                  { k: 'Amount', v: `₹${pendingTxn.amount.toLocaleString()}`, hi: true },
                  { k: 'Gold You Get', v: `${pendingTxn.gold_quantity}g`, gold: true },
                  { k: 'Order Ref', v: pendingTxn.transaction_id },
                ].map((r, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                    <span style={{ fontSize: 12, color: '#6b7280' }}>{r.k}</span>
                    <span style={{ fontSize: r.hi ? 14 : 11, fontWeight: r.hi ? 700 : 500, color: r.hi ? '#f0ece3' : r.gold ? '#e6c97a' : '#8a96a8', fontFamily: r.k === 'Order Ref' || r.k === 'Paid To' ? '"JetBrains Mono",monospace' : 'inherit' }}>{r.v}</span>
                  </div>
                ))}
              </div>

              <button className="btn-gold" onClick={handleVerify} disabled={loading || utrInput.length < 10}
                style={{ width: '100%', padding: 14, borderRadius: 14, fontSize: 15, fontFamily: '"Syne",sans-serif', opacity: utrInput.length < 10 ? 0.4 : 1 }}>
                {loading ? 'Verifying Payment...' : 'Verify & Claim Gold →'}
              </button>

              <button onClick={() => setStep('payment')} style={{ width: '100%', padding: 10, borderRadius: 14, fontSize: 13, marginTop: 8, background: 'none', border: '1px solid rgba(255,255,255,0.08)', color: '#6b7280', cursor: 'pointer', fontFamily: '"DM Sans",sans-serif' }}>
                ← Back to Payment Screen
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  )
}
