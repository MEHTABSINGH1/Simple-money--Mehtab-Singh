import React from 'react'
export default function Background() {
  return (
    <div className="fixed inset-0 -z-10">
      <div style={{ background: '#0b0f1a', position: 'absolute', inset: 0 }} />
      {/* Subtle gold glow top-right */}
      <div style={{ position:'absolute', top:'-80px', right:'-80px', width:'300px', height:'300px', borderRadius:'50%', background:'radial-gradient(circle, rgba(201,168,76,0.07) 0%, transparent 70%)', pointerEvents:'none' }} />
      {/* Green glow bottom-left */}
      <div style={{ position:'absolute', bottom:'-60px', left:'-60px', width:'240px', height:'240px', borderRadius:'50%', background:'radial-gradient(circle, rgba(0,200,150,0.05) 0%, transparent 70%)', pointerEvents:'none' }} />
    </div>
  )
}
