import { useState } from 'react'

interface CookieBannerProps {
  onOpenPolicy: () => void
}

function getConsentCookie(): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(/(?:^|;\s*)rv_cookie_consent=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : null
}

function saveConsent(value: 'all' | 'essential') {
  const maxAge = 60 * 60 * 24 * 365
  document.cookie = `rv_cookie_consent=${value}; max-age=${maxAge}; path=/; SameSite=Lax`
  try {
    localStorage.setItem('rv_cookie_consent', value)
  } catch {
    // Ignore storage quota errors
  }
}

export function CookieBanner({ onOpenPolicy }: CookieBannerProps) {
  const [visible, setVisible] = useState(() => {
    const hasCookie = getConsentCookie()
    let hasStorage: string | null = null
    try {
      hasStorage = localStorage.getItem('rv_cookie_consent')
    } catch {
      hasStorage = null
    }
    return !hasCookie && !hasStorage
  })

  if (!visible) return null

  const choose = (choice: 'all' | 'essential') => {
    saveConsent(choice)
    setVisible(false)
  }

  return (
    <aside
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 bg-[#FFFFFF]/95 backdrop-blur-md border border-[#FF971D]/40 p-5 shadow-2xl"
    >
      <p className="font-mono text-xs text-[#FF971D] uppercase tracking-widest mb-1.5">COOKIE PREFERENCES</p>
      <p className="text-xs text-[#1A1A1A]/80 leading-relaxed">
        We use essential cookies to remember your preferences and keep the site fast.{' '}
        <button type="button" onClick={onOpenPolicy} className="text-[#FF971D] underline cursor-pointer">
          Read Cookies Policy
        </button>
      </p>
      <div className="flex flex-wrap gap-2.5 mt-4">
        <button
          type="button"
          onClick={() => choose('all')}
          className="px-4 py-2 bg-[#CCFF00] text-black font-mono text-xs font-semibold uppercase tracking-wider hover:bg-white transition-colors cursor-pointer"
        >
          Accept All
        </button>
        <button
          type="button"
          onClick={() => choose('essential')}
          className="px-4 py-2 border border-white/25 text-white font-mono text-xs uppercase tracking-wider hover:border-[#CCFF00] hover:text-[#CCFF00] transition-colors cursor-pointer"
        >
          Essential Only
        </button>
      </div>
    </aside>
  )
}
