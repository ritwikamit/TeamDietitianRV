import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'

export function Preloader() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 1100)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] bg-[#FF971D] flex flex-col items-center justify-center gap-8 px-6"
          aria-label="Loading Dietitian Ranbir Virk"
        >
          <img
            src="/images/logo-white.webp"
            alt="Dietitian Ranbir Virk"
            className="h-20 sm:h-28 md:h-32 w-auto object-contain"
          />

          {/* Circular Dial Loading Animation */}
          <div className="relative w-12 h-12 flex items-center justify-center" aria-hidden="true">
            <svg className="w-full h-full animate-spin" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="3" />
              <circle
                cx="24"
                cy="24"
                r="20"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="85 126"
              />
            </svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
