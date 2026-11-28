import { Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface AutoPlayVideoCardProps {
  src: string
  label: string
}

export function AutoPlayVideoCard({ src, label }: AutoPlayVideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.play().catch(() => {})
        } else {
          el.pause()
        }
      },
      { threshold: 0.35 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="group relative aspect-[9/16] bg-black/50 border border-white/15 overflow-hidden hover:border-[#CCFF00] transition-colors">
      <video
        ref={videoRef}
        src={src}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        aria-label={label}
        className="w-full h-full object-cover"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end justify-between">
        <span className="font-mono text-[11px] text-white/85 uppercase tracking-wider">{label}</span>
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? `Unmute ${label}` : `Mute ${label}`}
          className="pointer-events-auto p-1.5 bg-black/60 border border-white/20 text-white hover:border-[#CCFF00] hover:text-[#CCFF00] transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  )
}
