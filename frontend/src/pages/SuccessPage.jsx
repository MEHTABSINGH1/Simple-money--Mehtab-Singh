import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useApp } from '../App'
import Background from '../components/Background'
import KuberAvatar from '../components/AiOrb'

export default function SuccessPage() {
  const navigate = useNavigate()
  const { lastTxn } = useApp()
  useEffect(() => { if (!lastTxn) navigate('/') }, [lastTxn])
  if (!lastTxn) return null
  const { transaction_id, amount, gold_quantity, gold_price, celebration } = lastTxn

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'20px', position:'relative' }}>
      <Background/>

      {/* Confetti dots */}
      {Array.from({length:12},(_,i)=>({x:Math.random()*100,c:['#c9a84c','#00c896','#e6c97a','#f97316'][i%4],d:i*0.15})).map((p,i)=>(
        <motion.div key={i} style={{ position:'fixed', left:`${p.x}%`, top:'-8px', width:8, height:8, borderRadius:'50%', background:p.c, pointerEvents:'none', zIndex:0 }}
          animate={{ y:'110vh', opacity:[1,0], rotate:360 }}
          transition={{ duration:2.5, delay:p.d, ease:'easeIn' }}/>
      ))}

      <motion.div style={{ width:'100%', maxWidth:400, position:'relative', zIndex:1, textAlign:'center' }}
        initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} transition={{ type:'spring', stiffness:180, damping:15 }}>

        {/* Success icon */}
        <motion.div style={{ width:96, height:96, borderRadius:'50%', background:'linear-gradient(135deg,#c9a84c,#9a7a32)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 20px', fontSize:44, boxShadow:'0 0 60px rgba(201,168,76,0.5)' }}
          animate={{ scale:[1,1.06,1] }} transition={{ duration:2, repeat:Infinity }}>🥇</motion.div>

        <h1 style={{ fontFamily:'"Syne",sans-serif', fontSize:28, fontWeight:700, color:'#f0ece3', marginBottom:4 }}>
          Purchase <span style={{ background:'linear-gradient(135deg,#e6c97a,#c9a84c)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Confirmed!</span>
        </h1>
        {celebration && <p style={{ color:'#8a96a8', fontSize:13, marginBottom:20 }}>{celebration}</p>}

        {/* Receipt card */}
        <div style={{ background:'linear-gradient(135deg,rgba(201,168,76,0.08),rgba(154,122,50,0.05))', border:'1px solid rgba(201,168,76,0.25)', borderRadius:20, padding:'20px 22px', marginBottom:16, textAlign:'left' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14, paddingBottom:14, borderBottom:'1px solid rgba(201,168,76,0.15)' }}>
            <div style={{ width:40, height:40, borderRadius:12, background:'linear-gradient(135deg,#c9a84c,#9a7a32)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🥇</div>
            <div>
              <p style={{ fontSize:14, fontWeight:600, color:'#f0ece3' }}>Digital Gold Purchase</p>
              <span style={{ fontSize:10, padding:'2px 8px', borderRadius:20, background:'rgba(0,200,150,0.1)', color:'#00c896', border:'1px solid rgba(0,200,150,0.2)' }}>SUCCESS</span>
            </div>
          </div>
          {[
            {k:'Transaction ID', v:transaction_id, mono:true},
            {k:'Amount Invested', v:`₹${amount?.toLocaleString()}`, big:true},
            {k:'Gold Received', v:`${parseFloat(gold_quantity).toFixed(6)}g`, gold:true},
            {k:'Price', v:`₹${gold_price?.toLocaleString()}/gram`},
          ].map((r,i)=>(
            <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
              <span style={{ fontSize:12, color:'#8a96a8' }}>{r.k}</span>
              <span style={{ fontSize:r.big?16:r.mono?11:13, fontWeight:r.big?700:500, color:r.big?'#f0ece3':r.gold?'#e6c97a':'#e0dbd0', fontFamily:r.mono?'"JetBrains Mono",monospace':'"DM Sans",sans-serif' }}>{r.v}</span>
            </div>
          ))}
        </div>

        {/* Kuber.AI tip */}
        <div style={{ display:'flex', gap:10, alignItems:'flex-start', background:'rgba(0,200,150,0.05)', border:'1px solid rgba(0,200,150,0.15)', borderRadius:14, padding:'12px 14px', marginBottom:20, textAlign:'left' }}>
          <KuberAvatar size={28}/>
          <div>
            <p style={{ fontSize:11, color:'#6b7280', marginBottom:2 }}>Kuber.AI tip</p>
            <p style={{ fontSize:12, color:'#e0dbd0', lineHeight:1.5 }}>Hold for 3+ years to benefit from LTCG indexation and maximize your gold investment returns.</p>
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          <button className="btn-ghost" onClick={() => navigate('/dashboard')} style={{ padding:'11px', borderRadius:12, fontSize:13 }}>Dashboard</button>
          <button className="btn-gold" onClick={() => navigate('/chat')} style={{ padding:'11px', borderRadius:12, fontSize:13 }}>Ask Kuber.AI →</button>
          <button className="btn-ghost" onClick={() => navigate('/purchase')} style={{ padding:'11px', borderRadius:12, fontSize:13 }}>Buy More Gold</button>
          <button className="btn-ghost" onClick={() => navigator.clipboard?.writeText(transaction_id)} style={{ padding:'11px', borderRadius:12, fontSize:13 }}>Copy TXN ID</button>
        </div>
      </motion.div>
    </div>
  )
}
