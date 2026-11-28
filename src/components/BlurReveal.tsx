import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

interface BlurRevealProps {
  children: ReactNode
  className?: string
  delay?: number
}

export function BlurReveal({ children, className = '', delay = 0 }: BlurRevealProps) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      initial={{ opacity: 0, filter: 'blur(10px)', y: 14 }}
      whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
