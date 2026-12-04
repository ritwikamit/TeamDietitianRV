import { Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface AutoPlayVideoCardProps {
  src: string
  label: string
}

export function AutoPlayVideoCard({ src, label }: AutoPlayVideoCardProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [shouldLoad, setShouldLoad] = useState(false)
  const [muted, setMuted] = useState(true)

  // Only attach video src when near the viewport so initial page load is instant
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const loadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true)
          loadObserver.disconnect()
        }
      },
      { rootMargin: '250px' }
    )

    loadObserver.observe(el)
    return () => loadObserver.disconnect()
  }, [])

  useEffect(() => {
    const el = videoRef.current
    if (!el || !shouldLoad) return

    const playObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.play().catch(() => {})
        } else {
          el.pause()
        }
      },
      { threshold: 0.35 }
    )

    playObserver.observe(el)
    return () => playObserver.disconnect()
  }, [shouldLoad])

  useEffect(() => {
    const onOtherUnmute = (e: Event) => {
      const source = (e as CustomEvent<HTMLVideoElement | null>).detail
      if (source !== videoRef.current) {
        if (videoRef.current) videoRef.current.muted = true
        setMuted(true)
      }
    }
    window.addEventListener('rv-video-unmute', onOtherUnmute)
    return () => window.removeEventListener('rv-video-unmute', onOtherUnmute)
  }, [])

  const toggleMute = () => {
    const nextMuted = !muted
    if (!nextMuted) {
      window.dispatchEvent(new CustomEvent('rv-video-unmute', { detail: videoRef.current }))
    }
    if (videoRef.current) {
      videoRef.current.muted = nextMuted
      if (!nextMuted) videoRef.current.play().catch(() => {})
    }
    setMuted(nextMuted)
  }

  return (
    <div
      ref={containerRef}
      className="group relative aspect-[9/16] bg-black/50 border border-[#FFE8D6] overflow-hidden hover:border-[#FF971D] transition-colors"
    >
      <video
        ref={videoRef}
        src={shouldLoad ? src : undefined}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        aria-label={label}
        className="w-full h-full object-cover"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end justify-between">
        <span className="font-mono text-[11px] text-[#1A1A1A]/85 uppercase tracking-wider">{label}</span>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? `Unmute ${label}` : `Mute ${label}`}
          className="pointer-events-auto p-1.5 bg-black/60 border border-[#FFE8D6] text-[#1A1A1A] hover:border-[#FF971D] hover:text-[#FF971D] transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  )
}
