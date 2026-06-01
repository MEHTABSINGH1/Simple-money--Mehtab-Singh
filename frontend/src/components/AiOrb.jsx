import React from 'react'
import { motion } from 'framer-motion'

// Kuber.AI style avatar — gold circle with K
export default function KuberAvatar({ size = 40, className = '' }) {
  return (
    <motion.div
      className={`flex-shrink-0 flex items-center justify-center rounded-full font-display font-bold kuber-glow ${className}`}
      style={{
        width: size, height: size,
        background: 'linear-gradient(135deg, #c9a84c, #9a7a32)',
        fontSize: size * 0.38,
        color: '#0b0f1a',
      }}
      animate={{ scale: [1, 1.04, 1] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    >
      K
    </motion.div>
  )
}
