import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Download } from 'lucide-react'
import { getTransactions, getIntentLogs } from '../services/api'
import NavBar from '../components/NavBar'
import Background from '../components/Background'

export default function TransactionHistory() {
  const navigate = useNavigate()
  const [txns, setTxns]   = useState([])
  const [logs, setLogs]   = useState([])
  const [tab, setTab]     = useState('txns')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getTransactions(), getIntentLogs()])
      .then(([t, l]) => { setTxns(t.data); setLogs(l.data) })
      .finally(() => setLoading(false))
  }, [])

  const INTENT_COLORS = {
    GOLD_INVESTMENT:'text-gold-400', PURCHASE_INTENT:'text-cyan-400',
    RISK_ANALYSIS:'text-purple-400', SAVINGS_ADVICE:'text-green-400',
    PORTFOLIO_ADVICE:'text-blue-400', GOAL_PLANNING:'text-orange-400',
    GENERAL_FINANCE:'text-slate-400',
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Background/>
      <NavBar/>
      <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/dashboard')} className="text-slate-400 hover:text-white transition-colors">
            <ArrowLeft size={18}/>
          </button>
          <h1 className="font-display text-xl font-bold text-white">History</h1>
        </div>

        <div className="flex gap-1 glass rounded-xl p-1 w-fit mb-5">
          {[['txns','Transactions'],['intents','Intent Logs']].map(([id,label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`px-4 py-2 rounded-lg text-sm font-body transition-all ${tab===id?'bg-cyan-400/10 text-cyan-400':'text-slate-400 hover:text-white'}`}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'txns' && (
          <div className="glass rounded-2xl p-5">
            {loading ? (
              <div className="text-center py-8 text-slate-500 font-body">Loading...</div>
            ) : txns.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-500 font-body text-sm mb-3">No transactions yet</p>
                <button onClick={() => navigate('/purchase')}
                  className="px-5 py-2.5 rounded-xl font-display font-bold text-sm text-navy-950"
                  style={{background:'linear-gradient(135deg,#fbbf24,#f97316)'}}>Buy Digital Gold</button>
              </div>
            ) : (
              <div className="space-y-2">
                {txns.map((t, i) => (
                  <motion.div key={i} className="flex justify-between items-center p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-all"
                    initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} transition={{delay:i*0.04}}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gold-400/10 flex items-center justify-center text-base">🥇</div>
                      <div>
                        <p className="text-white font-body text-sm font-medium">Digital Gold Purchase</p>
                        <p className="text-slate-500 text-xs font-mono">{t.transaction_id}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-body font-semibold">₹{t.amount?.toLocaleString()}</p>
                      <p className="text-slate-500 text-xs">{parseFloat(t.gold_quantity).toFixed(4)}g</p>
                      <p className="text-slate-600 text-xs">{new Date(t.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'2-digit'})}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'intents' && (
          <div className="glass rounded-2xl p-5">
            <p className="text-slate-500 text-xs font-body mb-4">AI-detected user intents from conversations</p>
            {loading ? (
              <div className="text-center py-8 text-slate-500 font-body">Loading...</div>
            ) : logs.length === 0 ? (
              <p className="text-slate-500 font-body text-sm text-center py-8">No intent logs yet. Start chatting!</p>
            ) : (
              <div className="space-y-2">
                {logs.map((l, i) => (
                  <motion.div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/3"
                    initial={{opacity:0}} animate={{opacity:1}} transition={{delay:i*0.03}}>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-body font-medium px-2.5 py-1 rounded-full bg-white/5 ${INTENT_COLORS[l.intent]||'text-slate-400'}`}>
                        {l.intent?.replace('_',' ')}
                      </span>
                      <p className="text-slate-400 text-xs font-body truncate max-w-[200px]">{l.snippet}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-xs font-body">{(l.confidence*100).toFixed(0)}% confidence</p>
                      <p className="text-slate-600 text-xs">{new Date(l.time).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
