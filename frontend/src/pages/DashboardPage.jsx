import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { getPortfolio, getSipCalc } from '../services/api'
import { useApp } from '../App'
import NavBar from '../components/NavBar'
import Background from '../components/Background'
import KuberAvatar from '../components/AiOrb'

// Score ring — like Simplify Money health score
function ScoreRing({ score }) {
  const r = 36, circ = 2 * Math.PI * r
  const offset = circ - (score / 10) * circ
  return (
    <div style={{ position:'relative', width:90, height:90 }}>
      <svg width="90" height="90" viewBox="0 0 90 90">
        <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8"/>
        <circle cx="45" cy="45" r={r} fill="none" stroke="#00c896" strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset} transform="rotate(-90 45 45)"
          style={{ filter:'drop-shadow(0 0 8px rgba(0,200,150,0.6))', transition:'stroke-dashoffset 1s ease' }}/>
      </svg>
      <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
        <span style={{ fontFamily:'"Syne",sans-serif', fontSize:20, fontWeight:700, color:'#00c896' }}>{score}</span>
        <span style={{ fontSize:9, color:'#6b7280' }}>/ 10</span>
      </div>
    </div>
  )
}

function StatCard({ label, value, sub, accent, i }) {
  return (
    <motion.div className="card-2" style={{ padding:'14px 16px' }}
      initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.07 }}>
      <p style={{ fontSize:11, color:'#6b7280', marginBottom:4 }}>{label}</p>
      <p style={{ fontFamily:'"Syne",sans-serif', fontSize:20, fontWeight:700, color: accent || '#f0ece3' }}>{value}</p>
      {sub && <p style={{ fontSize:10, color:'#374151', marginTop:2 }}>{sub}</p>}
    </motion.div>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const { user } = useApp()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('overview')
  const [sipBudget, setSipBudget] = useState(5000)
  const [sipData, setSipData] = useState(null)

  useEffect(() => { load() }, [])
  useEffect(() => { if (tab === 'sip') loadSip() }, [tab, sipBudget])

  const load = async () => {
    setLoading(true)
    try { const r = await getPortfolio(); setData(r.data) } catch {} finally { setLoading(false) }
  }
  const loadSip = async () => {
    try { const r = await getSipCalc(sipBudget); setSipData(r.data) } catch {}
  }

  const pf   = data?.portfolio || { total_gold:0, total_investment:0, current_value:0, returns_percent:0 }
  const txns = data?.transactions || []
  const recs = data?.recommendations || {}
  const chart= data?.chart_data || []
  const up   = pf.returns_percent >= 0

  // Health score derived from portfolio
  const healthScore = pf.total_gold > 0
    ? Math.min(9.5, 6.5 + pf.total_gold * 2).toFixed(1)
    : '6.0'

  const tabs = [['overview','Overview'],['analysis','AI Insights'],['history','History'],['sip','SIP Plan']]

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column' }}>
      <Background/><NavBar/>
      <div style={{ flex:1, maxWidth:900, margin:'0 auto', width:'100%', padding:'20px 16px' }}>

        {/* Header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 }}>
          <div>
            <h1 style={{ fontFamily:'"Syne",sans-serif', fontSize:22, fontWeight:700, color:'#f0ece3' }}>
              Hello, <span style={{ background:'linear-gradient(135deg,#e6c97a,#c9a84c)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>{user?.full_name}</span>
            </h1>
            <p style={{ color:'#6b7280', fontSize:12, marginTop:2 }}>
              {user?.financial_goal} · {user?.risk_profile} investor · Age {user?.age}
            </p>
          </div>
          <button onClick={load} style={{ padding:'6px 14px', borderRadius:10, fontSize:11, color:'#6b7280', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', cursor:'pointer', fontFamily:'"DM Sans",sans-serif' }}>
            {loading ? '↺ Loading...' : '↺ Refresh'}
          </button>
        </div>

        {/* Hero — money health + portfolio value */}
        <div style={{ background:'linear-gradient(135deg,#0f1929,#161d2e)', border:'1px solid rgba(201,168,76,0.15)', borderRadius:20, padding:'24px', marginBottom:20, display:'grid', gridTemplateColumns:'auto 1fr', gap:24, alignItems:'center', position:'relative', overflow:'hidden' }}>
          <div style={{ position:'absolute', top:-30, right:-30, width:150, height:150, borderRadius:'50%', background:'radial-gradient(circle,rgba(0,200,150,0.08),transparent)', pointerEvents:'none' }}/>
          <ScoreRing score={parseFloat(healthScore)}/>
          <div>
            <p style={{ fontSize:11, color:'#6b7280', marginBottom:2 }}>MONEY HEALTH SCORE</p>
            <div style={{ display:'flex', alignItems:'baseline', gap:10, marginBottom:8 }}>
              <span style={{ fontFamily:'"Syne",sans-serif', fontSize:28, fontWeight:700, color:'#f0ece3' }}>
                ₹{pf.current_value.toLocaleString('en-IN',{maximumFractionDigits:0})}
              </span>
              <span style={{ fontSize:12, padding:'2px 8px', borderRadius:20, background: up?'rgba(0,200,150,0.1)':'rgba(255,77,109,0.1)', color: up?'#00c896':'#ff4d6d' }}>
                {up?'↑':'↓'} {Math.abs(pf.returns_percent)}%
              </span>
            </div>
            <div style={{ display:'flex', gap:8, marginBottom:14 }}>
              <span className="pill-save" style={{ fontSize:11, padding:'3px 10px', borderRadius:20 }}>Save ₹20k</span>
              <span className="pill-invest" style={{ fontSize:11, padding:'3px 10px', borderRadius:20 }}>Invest ₹{Math.max(500,Math.round(pf.total_investment)).toLocaleString()}</span>
              <span className="pill-spend" style={{ fontSize:11, padding:'3px 10px', borderRadius:20 }}>Spend ₹10k</span>
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button className="btn-gold" onClick={() => navigate('/purchase')} style={{ padding:'8px 18px', borderRadius:10, fontSize:12 }}>🥇 Buy Gold</button>
              <button className="btn-ghost" onClick={() => navigate('/chat')} style={{ padding:'8px 18px', borderRadius:10, fontSize:12 }}>Ask Kuber.AI →</button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', gap:4, marginBottom:16, background:'#111827', padding:4, borderRadius:12, width:'fit-content', border:'1px solid rgba(255,255,255,0.05)' }}>
          {tabs.map(([id,l]) => (
            <button key={id} onClick={() => setTab(id)}
              style={{ padding:'6px 16px', borderRadius:9, fontSize:12, fontFamily:'"DM Sans",sans-serif', border:'none', cursor:'pointer', transition:'all 0.2s', background: tab===id?'rgba(201,168,76,0.12)':'transparent', color: tab===id?'#e6c97a':'#6b7280' }}>
              {l}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab==='overview' && (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:10 }} className="md:grid-cols-4">
              <StatCard label="Digital Gold" value={`${pf.total_gold.toFixed(4)}g`} sub="24K Pure" accent="#e6c97a" i={0}/>
              <StatCard label="Total Invested" value={`₹${pf.total_investment.toLocaleString()}`} sub="Capital deployed" i={1}/>
              <StatCard label="Current Value" value={`₹${pf.current_value.toLocaleString('en-IN',{maximumFractionDigits:0})}`} sub="At ₹9,500/g" accent={up?'#00c896':'#ff4d6d'} i={2}/>
              <StatCard label="Portfolio Score" value={healthScore+'/10'} sub={recs.health_label||'Building'} accent="#00c896" i={3}/>
            </div>

            {/* Bar chart */}
            {chart.length > 0 && (
              <div className="card-2" style={{ padding:'16px 18px' }}>
                <p style={{ fontSize:12, color:'#6b7280', marginBottom:12 }}>Monthly Investments</p>
                <div style={{ display:'flex', alignItems:'flex-end', gap:6, height:60 }}>
                  {chart.map((d,i) => {
                    const max = Math.max(...chart.map(x=>x.amount),1)
                    return (
                      <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                        <div style={{ width:'100%', borderRadius:'4px 4px 0 0', background:'linear-gradient(180deg,#c9a84c,#9a7a32)', opacity:0.5+(i/chart.length)*0.5, minHeight:4, height:`${(d.amount/max)*52}px` }}/>
                        <span style={{ fontSize:9, color:'#374151' }}>{d.month}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Kuber AI insight card */}
            {recs.primary_recommendation && (
              <div className="card" style={{ padding:16 }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
                  <KuberAvatar size={28}/>
                  <div>
                    <p style={{ fontSize:12, fontWeight:600, color:'#f0ece3' }}>Kuber.AI Insight</p>
                    <p style={{ fontSize:10, color:'#6b7280' }}>Personalized for {user?.full_name}</p>
                  </div>
                </div>
                <div style={{ background:'rgba(0,200,150,0.05)', border:'1px solid rgba(0,200,150,0.1)', borderRadius:10, padding:'10px 12px', marginBottom:10 }}>
                  <p style={{ fontSize:13, color:'#f0ece3', lineHeight:1.5 }}>{recs.primary_recommendation}</p>
                  {recs.reasoning && <p style={{ fontSize:11, color:'#6b7280', marginTop:4 }}>{recs.reasoning}</p>}
                </div>
                {recs.tips?.map((t,i) => (
                  <div key={i} style={{ display:'flex', gap:8, fontSize:12, color:'#8a96a8', marginTop:6 }}>
                    <span style={{ color:'#c9a84c', marginTop:2 }}>•</span>{t}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* AI INSIGHTS */}
        {tab==='analysis' && (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div className="card" style={{ padding:20 }}>
              <div style={{ display:'flex', gap:20, alignItems:'flex-start' }}>
                <div style={{ textAlign:'center' }}>
                  <ScoreRing score={parseFloat(healthScore)}/>
                  <p style={{ fontSize:10, color:'#6b7280', marginTop:6 }}>Portfolio Health</p>
                </div>
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:13, color:'#e0dbd0', lineHeight:1.6, marginBottom:14 }}>{recs.reasoning || 'Start investing in Digital Gold to build a strong portfolio foundation.'}</p>
                  {recs.allocation && (
                    <div>
                      <p style={{ fontSize:11, color:'#6b7280', marginBottom:10 }}>Recommended Allocation</p>
                      {Object.entries(recs.allocation).map(([k,v]) => (
                        <div key={k} style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                          <span style={{ fontSize:11, color:'#8a96a8', width:50, textTransform:'capitalize' }}>{k}</span>
                          <div style={{ flex:1, height:6, background:'rgba(255,255,255,0.06)', borderRadius:3 }}>
                            <div style={{ width:`${v}%`, height:'100%', borderRadius:3, background: k==='gold'?'linear-gradient(90deg,#c9a84c,#9a7a32)':k==='equity'?'linear-gradient(90deg,#00c896,#00a37a)':'rgba(255,255,255,0.15)', transition:'width 0.8s ease' }}/>
                          </div>
                          <span style={{ fontSize:11, color:'#f0ece3', width:28, textAlign:'right', fontWeight:600 }}>{v}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {recs.primary_recommendation && (
                    <div style={{ marginTop:14, padding:'10px 14px', borderRadius:10, background:'rgba(201,168,76,0.06)', border:'1px solid rgba(201,168,76,0.15)' }}>
                      <p style={{ fontSize:11, color:'#c9a84c', fontWeight:600, marginBottom:4 }}>⚡ Next Step</p>
                      <p style={{ fontSize:13, color:'#f0ece3' }}>{recs.primary_recommendation}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* HISTORY */}
        {tab==='history' && (
          <div className="card" style={{ padding:16 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <p style={{ fontSize:14, fontWeight:600, color:'#f0ece3' }}>Transactions</p>
              <button onClick={() => navigate('/history')} style={{ fontSize:11, color:'#c9a84c', background:'none', border:'none', cursor:'pointer' }}>View all →</button>
            </div>
            {txns.length === 0 ? (
              <div style={{ textAlign:'center', padding:'32px 0' }}>
                <p style={{ color:'#6b7280', fontSize:13, marginBottom:12 }}>No transactions yet</p>
                <button className="btn-gold" onClick={() => navigate('/purchase')} style={{ padding:'8px 18px', borderRadius:10, fontSize:12 }}>Buy Digital Gold</button>
              </div>
            ) : txns.slice(0,6).map((t,i) => (
              <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ width:36, height:36, borderRadius:10, background:'rgba(201,168,76,0.1)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 }}>🥇</div>
                  <div>
                    <p style={{ fontSize:13, color:'#f0ece3', fontWeight:500 }}>Digital Gold</p>
                    <p style={{ fontSize:10, color:'#374151', fontFamily:'"JetBrains Mono",monospace' }}>{t.transaction_id}</p>
                  </div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <p style={{ fontSize:13, color:'#f0ece3', fontWeight:600 }}>₹{t.amount?.toLocaleString()}</p>
                  <p style={{ fontSize:10, color:'#6b7280' }}>{parseFloat(t.gold_quantity).toFixed(4)}g</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SIP PLAN */}
        {tab==='sip' && (
          <div className="card" style={{ padding:20 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
              <KuberAvatar size={28}/>
              <div>
                <p style={{ fontSize:14, fontWeight:600, color:'#f0ece3' }}>Goal-Based SIP Planner</p>
                <p style={{ fontSize:11, color:'#6b7280' }}>Powered by Kuber.AI</p>
              </div>
            </div>
            <p style={{ fontSize:12, color:'#6b7280', marginBottom:16, marginTop:8 }}>Plan your monthly Digital Gold investment</p>

            <p style={{ fontSize:12, color:'#8a96a8', marginBottom:8 }}>Your Monthly Budget</p>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:16 }}>
              {[1000,2000,5000,10000,20000].map(a => (
                <button key={a} onClick={() => setSipBudget(a)}
                  style={{ padding:'6px 14px', borderRadius:20, fontSize:12, cursor:'pointer', fontFamily:'"DM Sans",sans-serif', border:'1px solid', transition:'all 0.2s', background: sipBudget===a?'rgba(201,168,76,0.12)':'transparent', color: sipBudget===a?'#e6c97a':'#6b7280', borderColor: sipBudget===a?'rgba(201,168,76,0.4)':'rgba(255,255,255,0.08)' }}>
                  ₹{a.toLocaleString()}
                </button>
              ))}
            </div>

            {sipData && (
              <>
                <div style={{ background:'linear-gradient(135deg,rgba(201,168,76,0.08),rgba(154,122,50,0.05))', border:'1px solid rgba(201,168,76,0.2)', borderRadius:14, padding:'16px 18px', marginBottom:14 }}>
                  <p style={{ fontSize:11, color:'#c9a84c', marginBottom:4 }}>RECOMMENDED MONTHLY SIP</p>
                  <p style={{ fontFamily:'"Syne",sans-serif', fontSize:28, fontWeight:700, color:'#e6c97a' }}>₹{sipData.recommended_monthly_sip?.toLocaleString()}</p>
                  <p style={{ fontSize:12, color:'#8a96a8', marginTop:4 }}>{sipData.rationale}</p>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginBottom:14 }}>
                  {sipData.tenures?.map((t,i) => (
                    <div key={i} className="card-2" style={{ padding:'12px 14px', textAlign:'center' }}>
                      <p style={{ fontSize:10, color:'#6b7280', marginBottom:4 }}>{t.years} Year{t.years>1?'s':''}</p>
                      <p style={{ fontFamily:'"Syne",sans-serif', fontWeight:700, fontSize:18, color:'#e6c97a' }}>{t.grams}g</p>
                      <p style={{ fontSize:12, color:'#f0ece3', fontWeight:500 }}>₹{t.value?.toLocaleString()}</p>
                    </div>
                  ))}
                </div>
                <button className="btn-gold" onClick={() => navigate('/purchase')} style={{ width:'100%', padding:'12px', borderRadius:12, fontSize:13 }}>
                  Start SIP → ₹{sipData.recommended_monthly_sip?.toLocaleString()}/month
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
