import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import { onboard } from '../services/api'
import { useApp } from '../App'
import Background from '../components/Background'
import AiOrb from '../components/AiOrb'

const GOALS   = ['Wealth Creation','Retirement Planning','Child Education','Emergency Fund','Buy a Home','Debt Freedom']
const RISKS   = [
  { v: 'conservative', l: 'Conservative', d: 'Safety first, FDs + Gold', emoji: '🛡️' },
  { v: 'moderate',     l: 'Moderate',     d: 'Balanced growth & safety', emoji: '⚖️' },
  { v: 'aggressive',   l: 'Aggressive',   d: 'High growth, higher risk',  emoji: '🚀' },
]
const STEPS   = ['Your Details', 'Financial Goal', 'Risk Profile']

export default function OnboardPage() {
  const navigate = useNavigate()
  const { user, saveUser } = useApp()
  const [step, setStep]   = useState(0)
  const [loading, setLoading] = useState(false)
  const [form, setForm]   = useState({
    full_name: user?.full_name || '', gender: '', age: '', financial_goal: '', risk_profile: ''
  })

  const valid = () => {
    if (step === 0) return form.full_name.trim().length > 1 && form.gender && parseInt(form.age) > 0
    if (step === 1) return !!form.financial_goal
    if (step === 2) return !!form.risk_profile
    return false
  }

  const submit = async () => {
    setLoading(true)
    try {
      await onboard({ ...form, age: parseInt(form.age) })
      saveUser({ ...user, ...form, age: parseInt(form.age) })
      toast.success(`Welcome, ${form.full_name}! 🎉`)
      navigate('/chat')
    } catch (err) {
      toast.error('Could not save profile')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative">
      <Background />
      <motion.div className="w-full max-w-lg" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-6">
          <AiOrb size={40} />
          <div>
            <p className="font-display text-lg font-bold text-white">Complete your profile</p>
            <p className="text-slate-400 text-sm font-body">Help Arya personalize your experience</p>
          </div>
        </div>

        {/* Progress */}
        <div className="flex gap-2 mb-6">
          {STEPS.map((s, i) => (
            <div key={i} className="flex-1">
              <div className={`h-1 rounded-full transition-all duration-500 ${i <= step ? 'bg-cyan-400' : 'bg-white/10'}`} />
              <p className={`text-xs mt-1 font-body ${i === step ? 'text-cyan-400' : 'text-slate-600'}`}>{s}</p>
            </div>
          ))}
        </div>

        <div className="glass rounded-3xl p-8">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="s0" initial={{ opacity:0,x:20 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:-20 }}>
                <h3 className="font-display text-2xl font-bold text-white mb-6">Tell us about yourself</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-slate-400 text-sm font-body block mb-1.5">Full Name</label>
                    <input value={form.full_name} onChange={e => setForm({...form,full_name:e.target.value})}
                      placeholder="Rahul Sharma"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-body placeholder-slate-600 focus:outline-none focus:border-cyan-400/50 transition-all" />
                  </div>
                  <div>
                    <label className="text-slate-400 text-sm font-body block mb-1.5">Gender</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Male','Female','Other'].map(g => (
                        <button key={g} onClick={() => setForm({...form,gender:g.toLowerCase()})}
                          className={`py-2.5 rounded-xl text-sm font-body border transition-all ${form.gender===g.toLowerCase() ? 'bg-cyan-400/10 border-cyan-400 text-cyan-400' : 'border-white/10 text-slate-400 hover:border-white/20'}`}>
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-slate-400 text-sm font-body block mb-1.5">Age</label>
                    <input type="number" value={form.age} onChange={e => setForm({...form,age:e.target.value})}
                      placeholder="28" min="18" max="80"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-body placeholder-slate-600 focus:outline-none focus:border-cyan-400/50 transition-all" />
                  </div>
                </div>
              </motion.div>
            )}
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity:0,x:20 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:-20 }}>
                <h3 className="font-display text-2xl font-bold text-white mb-6">What's your financial goal?</h3>
                <div className="grid grid-cols-2 gap-3">
                  {GOALS.map(g => (
                    <button key={g} onClick={() => setForm({...form,financial_goal:g})}
                      className={`py-3 px-4 rounded-xl text-sm font-body text-left border transition-all ${form.financial_goal===g ? 'bg-cyan-400/10 border-cyan-400 text-cyan-400' : 'border-white/10 text-slate-400 hover:border-white/20'}`}>
                      {g}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
            {step === 2 && (
              <motion.div key="s2" initial={{ opacity:0,x:20 }} animate={{ opacity:1,x:0 }} exit={{ opacity:0,x:-20 }}>
                <h3 className="font-display text-2xl font-bold text-white mb-6">Your risk appetite?</h3>
                <div className="space-y-3">
                  {RISKS.map(r => (
                    <button key={r.v} onClick={() => setForm({...form,risk_profile:r.v})}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${form.risk_profile===r.v ? 'border-cyan-400/50 bg-cyan-400/5' : 'border-white/10 hover:border-white/20'}`}>
                      <span className="text-2xl">{r.emoji}</span>
                      <div>
                        <p className="font-display font-semibold text-white">{r.l}</p>
                        <p className="text-slate-400 text-sm font-body">{r.d}</p>
                      </div>
                      {form.risk_profile===r.v && <div className="ml-auto w-4 h-4 rounded-full bg-cyan-400" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex justify-between mt-5">
          <button onClick={() => step>0?setStep(step-1):navigate('/login')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-slate-400 hover:text-white border border-white/10 hover:border-white/20 transition-all font-body text-sm">
            <ArrowLeft size={15}/> Back
          </button>
          {step < 2 ? (
            <button disabled={!valid()} onClick={() => setStep(step+1)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-body font-medium text-sm transition-all disabled:opacity-30"
              style={{ background: valid() ? 'linear-gradient(135deg,#22d3ee,#6366f1)' : '#1e293b', color: valid() ? '#03050f' : '#64748b' }}>
              Continue <ArrowRight size={15}/>
            </button>
          ) : (
            <button disabled={!valid()||loading} onClick={submit}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-display font-bold text-sm transition-all disabled:opacity-30"
              style={{ background:'linear-gradient(135deg,#22d3ee,#6366f1)', color:'#03050f' }}>
              {loading ? 'Saving...' : <>Start Journey <ArrowRight size={15}/></>}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  )
}
