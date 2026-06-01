import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { sendMessage, getChatHistory, clearHistory, purchaseGold } from '../services/api'
import { useApp } from '../App'
import NavBar from '../components/NavBar'
import Background from '../components/Background'
import KuberAvatar from '../components/AiOrb'

// Render markdown-lite
function renderMd(text) {
  if (!text) return ''
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#f0ece3">$1</strong>')
    .replace(/^• (.+)$/gm, '<li style="margin-left:12px;margin-top:4px;display:flex;gap:6px"><span style="color:#c9a84c;margin-top:2px">•</span><span>$1</span></li>')
    .replace(/^(\d+)\. (.+)$/gm, '<li style="margin-left:12px;margin-top:4px;display:flex;gap:6px"><span style="color:#c9a84c;font-size:11px;margin-top:3px">$1.</span><span>$2</span></li>')
    .replace(/(<li.*<\/li>\n?)+/g, '<ul style="margin:6px 0">$&</ul>')
    .replace(/\n\n/g,'</p><p style="margin-top:8px">')
    .replace(/\n/g,'<br/>')
}

const STARTERS = [
  'Where should I put my surplus ₹40k this month?',
  'Is gold a safe investment right now?',
  'How do I improve my Money Health Score?',
  'Set up a ₹500/month Gold SIP for me',
  "What's the tax on digital gold?",
  'Best investment for a first-time investor?',
]

function TypingIndicator() {
  return (
    <div style={{ display:'flex', alignItems:'flex-end', gap:10, marginBottom:14 }}>
      <KuberAvatar size={32} />
      <div className="bubble-ai" style={{ padding:'10px 14px' }}>
        <div style={{ display:'flex', gap:5 }}>
          <div className="dot-1" style={{ width:7, height:7, borderRadius:'50%', background:'#c9a84c' }}/>
          <div className="dot-2" style={{ width:7, height:7, borderRadius:'50%', background:'#c9a84c' }}/>
          <div className="dot-3" style={{ width:7, height:7, borderRadius:'50%', background:'#c9a84c' }}/>
        </div>
      </div>
    </div>
  )
}

const INTENT_LABELS = {
  GOLD_INVESTMENT:'Gold', PURCHASE_INTENT:'Investing', RISK_ANALYSIS:'Risk Analysis',
  SAVINGS_ADVICE:'Savings', PORTFOLIO_ADVICE:'Portfolio', GOAL_PLANNING:'Goal Planning',
  GENERAL_FINANCE:'Finance',
}

function Msg({ msg, userInitial }) {
  const isUser = msg.role === 'user'
  const label  = INTENT_LABELS[msg.intent]
  return (
    <div className="msg-in" style={{ display:'flex', flexDirection:isUser?'row-reverse':'row', alignItems:'flex-end', gap:10, marginBottom:14 }}>
      {!isUser && <KuberAvatar size={32}/>}
      {isUser && (
        <div style={{ width:32, height:32, borderRadius:'50%', background:'rgba(201,168,76,0.2)', border:'1px solid rgba(201,168,76,0.3)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:600, color:'#e6c97a', flexShrink:0 }}>
          {userInitial}
        </div>
      )}
      <div style={{ maxWidth:'75%', display:'flex', flexDirection:'column', gap:4, alignItems: isUser?'flex-end':'flex-start' }}>
        {!isUser && label && (
          <span style={{ fontSize:10, padding:'2px 8px', borderRadius:20, background:'rgba(201,168,76,0.1)', color:'#c9a84c', border:'1px solid rgba(201,168,76,0.15)' }}>{label}</span>
        )}
        <div className={isUser ? 'bubble-user' : 'bubble-ai'} style={{ padding:'11px 15px', fontSize:13.5, lineHeight:1.6 }}>
          {isUser ? msg.message : <div dangerouslySetInnerHTML={{ __html: renderMd(msg.message) }}/>}
        </div>
        {msg.timestamp && (
          <span style={{ fontSize:10, color:'#374151' }}>{new Date(msg.timestamp).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</span>
        )}
      </div>
    </div>
  )
}

function GoldNudge({ amount, onConfirm, onDismiss }) {
  const [loading, setLoading] = useState(false)
  return (
    <motion.div initial={{ opacity:0, scale:0.97 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0 }}
      className="nudge-card" style={{ padding:'14px 16px', marginBottom:14 }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:40, height:40, borderRadius:12, background:'linear-gradient(135deg,#c9a84c,#9a7a32)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>🥇</div>
          <div>
            <p style={{ color:'#e6c97a', fontWeight:600, fontSize:13 }}>
              {amount ? `Invest ₹${amount.toLocaleString()} in Digital Gold` : 'Invest in 24K Digital Gold?'}
            </p>
            <p style={{ color:'#6b7280', fontSize:11, marginTop:2 }}>SafeGold · MMTC-PAMP vaults · Instant · from ₹10</p>
          </div>
        </div>
        <div style={{ display:'flex', gap:8, flexShrink:0 }}>
          <button onClick={onDismiss} className="btn-ghost" style={{ padding:'6px 12px', borderRadius:8, fontSize:11 }}>Later</button>
          <button className="btn-gold" style={{ padding:'6px 14px', borderRadius:10, fontSize:12 }}
            onClick={async () => { setLoading(true); try { await onConfirm() } finally { setLoading(false) } }}
            disabled={loading}>
            {loading ? '...' : amount ? `Yes, invest ₹${amount.toLocaleString()}` : 'Yes, invest →'}
          </button>
        </div>
      </div>
    </motion.div>
  )
}

// Money Health Score mini card (like Simplify Money)
function HealthCard() {
  return (
    <div style={{ background:'rgba(0,200,150,0.06)', border:'1px solid rgba(0,200,150,0.15)', borderRadius:14, padding:'12px 16px', marginBottom:16, display:'flex', alignItems:'center', gap:14 }}>
      <div style={{ position:'relative', width:54, height:54, flexShrink:0 }}>
        <svg width="54" height="54" viewBox="0 0 54 54">
          <circle cx="27" cy="27" r="22" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6"/>
          <circle cx="27" cy="27" r="22" fill="none" stroke="#00c896" strokeWidth="6" strokeLinecap="round"
            strokeDasharray="138.2" strokeDashoffset="27.64" transform="rotate(-90 27 27)"
            style={{ filter:'drop-shadow(0 0 6px rgba(0,200,150,0.5))' }}/>
        </svg>
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <span style={{ fontSize:13, fontWeight:700, color:'#00c896', fontFamily:'"Syne",sans-serif' }}>8.2</span>
        </div>
      </div>
      <div>
        <p style={{ fontSize:11, color:'#6b7280', marginBottom:2 }}>MONEY HEALTH</p>
        <p style={{ fontSize:14, fontWeight:600, color:'#f0ece3' }}>8.2 / 10 <span style={{ color:'#00c896', fontSize:11 }}>↑ 0.4 this month</span></p>
        <div style={{ display:'flex', gap:8, marginTop:4 }}>
          <span className="pill-save" style={{ fontSize:10, padding:'2px 8px', borderRadius:20 }}>Save ₹20k</span>
          <span className="pill-invest" style={{ fontSize:10, padding:'2px 8px', borderRadius:20 }}>Invest ₹15k</span>
          <span className="pill-spend" style={{ fontSize:10, padding:'2px 8px', borderRadius:20 }}>Spend ₹10k</span>
        </div>
      </div>
    </div>
  )
}

export default function ChatPage() {
  const { user, setLastTxn } = useApp()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [nudge, setNudge] = useState(null)
  const [sugs, setSugs] = useState([])
  const [started, setStarted] = useState(false)
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => { load() }, [])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior:'smooth' }) }, [messages, typing])

  const load = async () => {
    try {
      const r = await getChatHistory()
      if (r.data.length > 0) { setMessages(r.data); setStarted(true) }
    } catch {}
  }

  const handleSend = useCallback(async (text) => {
    const msg = (text || input).trim()
    if (!msg || typing) return
    setStarted(true); setInput(''); setTyping(true); setNudge(null)
    if (inputRef.current) inputRef.current.style.height = 'auto'
    setMessages(p => [...p, { role:'user', message:msg, timestamp:new Date().toISOString() }])
    try {
      const res = await sendMessage(msg)
      const d = res.data
      setMessages(p => [...p, { role:'assistant', message:d.reply, intent:d.intent, timestamp:new Date().toISOString() }])
      setSugs(d.suggested_prompts || [])
      if (d.redirect_to_purchase_api || d.gold_interest) setTimeout(() => setNudge({ amount: d.amount_mentioned }), 500)
    } catch (err) {
      toast.error(err.message || 'Connection failed')
      setMessages(p => [...p, { role:'assistant', message:'⚠️ Cannot connect to backend. Ensure uvicorn is running on port 8000.' }])
    } finally { setTyping(false) }
  }, [input, typing])

  const handlePurchase = async (amount) => {
    const res = await purchaseGold(amount || 1000)
    setLastTxn(res.data); setNudge(null)
    toast.success('🥇 Gold purchased!'); navigate('/success')
  }

  const userInitial = user?.full_name?.[0]?.toUpperCase() || 'U'

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column' }}>
      <Background/>
      <NavBar/>
      <div style={{ flex:1, display:'flex', flexDirection:'column', maxWidth:720, margin:'0 auto', width:'100%', padding:'0 16px 12px' }}>

        {/* Pre-chat hero — Kuber.AI style */}
        <AnimatePresence>
          {!started && (
            <motion.div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'center', padding:'24px 0' }}
              exit={{ opacity:0, y:-16, transition:{ duration:0.2 } }}>

              {/* Kuber.AI header */}
              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
                <KuberAvatar size={48}/>
                <div>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <p style={{ fontFamily:'"Syne",sans-serif', fontSize:18, fontWeight:700, color:'#f0ece3' }}>Kuber.AI</p>
                    <span style={{ fontSize:10, padding:'2px 8px', borderRadius:20, background:'rgba(0,200,150,0.1)', color:'#00c896', border:'1px solid rgba(0,200,150,0.2)' }}>● Online</span>
                  </div>
                  <p style={{ color:'#6b7280', fontSize:12 }}>Your 24×7 AI financial advisor · 22 languages</p>
                </div>
              </div>

              {/* Money Health Card — like Simplify Money */}
              <HealthCard />

              {/* Welcome */}
              <p style={{ color:'#f0ece3', fontSize:15, marginBottom:4 }}>
                Hi <span style={{ color:'#e6c97a', fontWeight:600 }}>{user?.full_name}</span>! 👋
              </p>
              <p style={{ color:'#6b7280', fontSize:13, marginBottom:20 }}>
                What's on your mind today? I'll give you a clear next step — not just a chart.
              </p>

              {/* Starter prompts grid */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                {STARTERS.map((s,i) => (
                  <motion.button key={i} onClick={() => handleSend(s)}
                    className="card-2"
                    style={{ padding:'12px 14px', textAlign:'left', fontSize:12, color:'#9ca3af', cursor:'pointer', border:'1px solid rgba(255,255,255,0.05)', borderRadius:12, fontFamily:'"DM Sans",sans-serif', lineHeight:1.4, transition:'all 0.2s', background:'#161d2e' }}
                    whileHover={{ borderColor:'rgba(201,168,76,0.2)', color:'#f0ece3' }}
                    initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.06 }}>
                    {s}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat messages */}
        {started && (
          <>
            <div style={{ display:'flex', justifyContent:'space-between', padding:'10px 0 6px', borderBottom:'1px solid rgba(255,255,255,0.04)', marginBottom:12 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <KuberAvatar size={22}/>
                <span style={{ fontSize:12, color:'#6b7280' }}>Kuber.AI · {messages.length} messages</span>
              </div>
              <button onClick={async () => { await clearHistory(); setMessages([]); setStarted(false); setSugs([]) }}
                style={{ fontSize:11, color:'#374151', background:'none', border:'none', cursor:'pointer', fontFamily:'"DM Sans",sans-serif' }}>
                Clear
              </button>
            </div>

            <div style={{ flex:1, overflowY:'auto', paddingBottom:8 }}>
              {messages.map((m,i) => <Msg key={i} msg={m} userInitial={userInitial}/>)}
              {typing && <TypingIndicator/>}
              <AnimatePresence>
                {nudge !== null && !typing && (
                  <GoldNudge amount={nudge?.amount} onConfirm={() => handlePurchase(nudge?.amount)} onDismiss={() => setNudge(null)}/>
                )}
              </AnimatePresence>
              <div ref={endRef}/>
            </div>
          </>
        )}

        {/* Suggested prompts */}
        {started && !typing && sugs.length > 0 && (
          <div style={{ display:'flex', gap:6, flexWrap:'wrap', padding:'6px 0', marginBottom:8 }}>
            {sugs.slice(0,3).map((s,i) => (
              <button key={i} onClick={() => handleSend(s)}
                style={{ padding:'5px 12px', borderRadius:20, border:'1px solid rgba(201,168,76,0.2)', background:'rgba(201,168,76,0.05)', color:'#c9a84c', fontSize:11, cursor:'pointer', fontFamily:'"DM Sans",sans-serif' }}>
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input box */}
        <div style={{ background:'#111827', border:'1px solid rgba(201,168,76,0.15)', borderRadius:16, display:'flex', alignItems:'flex-end', gap:8, padding:'8px 10px' }}>
          <button onClick={() => navigate('/purchase')}
            style={{ width:34, height:34, borderRadius:10, background:'rgba(201,168,76,0.1)', border:'1px solid rgba(201,168,76,0.2)', color:'#c9a84c', fontSize:16, cursor:'pointer', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center' }}
            title="Buy Gold">🥇</button>
          <textarea ref={inputRef} value={input} rows={1} maxLength={500}
            onChange={e => { setInput(e.target.value); e.target.style.height='auto'; e.target.style.height=Math.min(e.target.scrollHeight,120)+'px' }}
            onKeyDown={e => { if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();handleSend()} }}
            placeholder="Ask me about your money — budgeting, gold, SIP, tax..."
            style={{ flex:1, background:'transparent', border:'none', outline:'none', color:'#f0ece3', fontSize:14, fontFamily:'"DM Sans",sans-serif', resize:'none', minHeight:36, maxHeight:120, padding:'6px 4px', lineHeight:1.5 }}
          />
          <button onClick={() => handleSend()} disabled={!input.trim()||typing}
            className="btn-gold"
            style={{ width:36, height:36, borderRadius:10, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, opacity:(!input.trim()||typing)?0.3:1 }}>
            {typing ? <div style={{ width:16, height:16, border:'2px solid rgba(11,15,26,0.3)', borderTopColor:'#0b0f1a', borderRadius:'50%', animation:'spin 0.8s linear infinite' }}/> : '↑'}
          </button>
        </div>
        <p style={{ textAlign:'center', color:'#1f2937', fontSize:10, marginTop:6 }}>Kuber.AI · Zero commission · Judgment-free advice</p>
      </div>
    </div>
  )
}
