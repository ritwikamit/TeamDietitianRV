import { Check, Copy, ExternalLink, Mic, MicOff, RotateCcw, Sparkles, Star, Wand2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  copyToClipboardRobust,
  devanagariToLatin,
  generateOfflineHumanReview,
  mergeSpeechChunks,
  type ReviewLang,
} from '../utils/reviewEngine'

const DESKTOP_REVIEW_DIALOG_URL =
  'https://www.google.com/search?q=Team+Dietitian+Ranbir+Virk+Chandigarh#lrd=0x390fef7bb6d35225:0x5d5db922e57fd765,3'
const MOBILE_SEARCH_PLACE_URL =
  'https://www.google.com/search?q=Team+Dietitian+Ranbir+Virk+Chandigarh#sv=CAwSqwEKBmxjbF9wdhIqCgFxEiVUZWFtIERpZXRpdGlhbiBSYW5iaXIgVmlyayBDaGFuZGlnYXJoEggKAmhsEgJlbhJXCgNwdnESUENnMHZaeTh4TVhkZmJtSjVhR001U2lWVVpXRnRJRVJwWlhScGRHbGhiaUJTWVc1aWFYSWdWbWx5YXlCRGFHRnVaR2xuWVhKb2dBRUJrQUVCGhJsb2NhbC1wbGFjZS12aWV3ZXIYCiDnlvP_Dw'

function getGoogleReviewUrl(): string {
  const placeId = import.meta.env.VITE_GOOGLE_PLACE_ID as string | undefined
  if (placeId) {
    return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`
  }
  const customUrl = import.meta.env.VITE_GOOGLE_REVIEW_URL as string | undefined
  if (customUrl) return customUrl

  if (typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    return MOBILE_SEARCH_PLACE_URL
  }
  return DESKTOP_REVIEW_DIALOG_URL
}

type SpeechResultItem = {
  isFinal: boolean
  0?: { transcript: string }
}

type SpeechRec = {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  onresult: ((e: { results: ArrayLike<SpeechResultItem> }) => void) | null
  onerror: ((e: { error?: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

export function ReviewBooster() {
  const [rating, setRating] = useState(5)
  const [lang, setLang] = useState<ReviewLang>('hi')
  const [reviewText, setReviewText] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [listening, setListening] = useState(false)
  const [speechError, setSpeechError] = useState<string | null>(null)
  const [recentReviews, setRecentReviews] = useState<string[]>([])
  const [reviewTargetUrl] = useState(() => getGoogleReviewUrl())

  const typeTimerRef = useRef<number | null>(null)
  const recRef = useRef<SpeechRec | null>(null)
  const baseTextRef = useRef('')

  useEffect(() => {
    return () => {
      if (typeTimerRef.current) window.clearInterval(typeTimerRef.current)
      recRef.current?.stop()
    }
  }, [])

  // Fast typewriter effect: 2 chars every 12ms
  const streamTypewriter = (fullText: string) => {
    if (typeTimerRef.current) window.clearInterval(typeTimerRef.current)
    setReviewText('')
    let idx = 0
    typeTimerRef.current = window.setInterval(() => {
      idx += 2
      setReviewText(fullText.slice(0, idx))
      if (idx >= fullText.length && typeTimerRef.current) {
        window.clearInterval(typeTimerRef.current)
        typeTimerRef.current = null
      }
    }, 12)
  }

  const runHybridEngine = async (action: 'generate' | 'improve') => {
    if (action === 'improve' && !reviewText.trim()) return
    setLoading(true)
    setCopied(false)

    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), 4500)

    try {
      const res = await fetch('/api/feedback/improve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          action,
          lang,
          rating,
          text: reviewText,
          recentReviews,
        }),
      })
      window.clearTimeout(timeoutId)

      if (!res.ok) throw new Error('API fallback')
      const data = (await res.json()) as { review?: string }
      if (!data.review) throw new Error('Empty')

      const next = data.review.toLowerCase()
      setRecentReviews((prev) => [...prev.slice(-6), next])
      streamTypewriter(next)
    } catch {
      window.clearTimeout(timeoutId)
      const fallback =
        action === 'improve' && reviewText.trim()
          ? devanagariToLatin(reviewText.trim()).toLowerCase()
          : generateOfflineHumanReview(lang)
      setRecentReviews((prev) => [...prev.slice(-6), fallback])
      streamTypewriter(fallback)
    } finally {
      setLoading(false)
    }
  }

  const toggleVoiceTyping = () => {
    if (listening) {
      recRef.current?.stop()
      setListening(false)
      return
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRec
      webkitSpeechRecognition?: new () => SpeechRec
    }
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition
    if (!SpeechCtor) {
      setSpeechError('Voice typing requires Chrome, Edge, or Safari.')
      return
    }

    setSpeechError(null)
    baseTextRef.current = reviewText.trim()

    const rec = new SpeechCtor()
    rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    rec.continuous = true
    rec.interimResults = true
    rec.maxAlternatives = 1

    rec.onresult = (e) => {
      let finalChunk = ''
      let interimChunk = ''
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i]
        const raw = res[0]?.transcript ?? ''
        const normalized = devanagariToLatin(raw).toLowerCase().trim()
        if (!normalized) continue
        if (res.isFinal) {
          finalChunk = mergeSpeechChunks(finalChunk, normalized)
        } else {
          interimChunk = mergeSpeechChunks(interimChunk, normalized)
        }
      }
      const combined = mergeSpeechChunks(baseTextRef.current, mergeSpeechChunks(finalChunk, interimChunk))
      setReviewText(combined.toLowerCase())
    }

    rec.onerror = (ev) => {
      setListening(false)
      if (ev.error === 'not-allowed') {
        setSpeechError('Microphone permission denied.')
      }
    }
    rec.onend = () => {
      setListening(false)
    }

    recRef.current = rec
    rec.start()
    setListening(true)
  }

  const handleCopyBeforeOpen = () => {
    let textToCopy = reviewText.trim().toLowerCase()
    if (!textToCopy) {
      textToCopy = generateOfflineHumanReview(lang)
      setReviewText(textToCopy)
    }
    copyToClipboardRobust(textToCopy)
    setCopied(true)
  }

  return (
    <div className="border border-white/15 bg-[#333333]/50 backdrop-blur-md p-4 sm:p-8 md:p-10 space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Star Rating */}
        <div className="flex items-center gap-1.5" role="group" aria-label="Select star rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`${star} star${star > 1 ? 's' : ''}`}
              className="p-1 cursor-pointer transition-transform hover:scale-110"
            >
              <Star
                className={`w-6 h-6 ${star <= rating ? 'fill-[#CCFF00] text-[#CCFF00]' : 'text-white/25'}`}
              />
            </button>
          ))}
        </div>

        {/* Language Switcher */}
        <div className="inline-flex border border-white/20">
          <button
            type="button"
            onClick={() => setLang('hi')}
            className={`px-3.5 py-1.5 font-mono text-xs uppercase cursor-pointer transition-colors ${
              lang === 'hi' ? 'bg-[#CCFF00] text-black font-semibold' : 'text-white/70 hover:text-white'
            }`}
          >
            Hinglish
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-3.5 py-1.5 font-mono text-xs uppercase cursor-pointer transition-colors ${
              lang === 'en' ? 'bg-[#CCFF00] text-black font-semibold' : 'text-white/70 hover:text-white'
            }`}
          >
            English
          </button>
        </div>
      </div>

      {/* Review Textarea + Voice Mic */}
      <div className="relative">
        <textarea
          rows={4}
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value.toLowerCase())}
          placeholder="tap 'generate review' or speak/type your experience in your own words..."
          aria-label="Your review text"
          className="w-full bg-black/40 border border-white/20 p-4 pr-12 text-sm sm:text-base text-white placeholder:text-white/35 focus:outline-none focus:border-[#CCFF00] transition-colors resize-none"
        />
        <button
          type="button"
          onClick={toggleVoiceTyping}
          aria-label={listening ? 'Stop voice typing' : 'Start voice typing'}
          title={listening ? 'Stop voice typing' : 'Voice typing'}
          className={`absolute top-3 right-3 p-2 border transition-colors cursor-pointer ${
            listening
              ? 'border-[#CCFF00] bg-[#CCFF00] text-black animate-pulse'
              : 'border-white/20 text-white/70 hover:border-[#CCFF00] hover:text-[#CCFF00]'
          }`}
        >
          {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
      </div>

      {listening && (
        <p className="font-mono text-[11px] text-[#CCFF00]">
          LISTENING ({lang === 'hi' ? 'HINGLISH' : 'ENGLISH'})... SPEAK NATURALLY
        </p>
      )}
      {speechError && <p className="font-mono text-[11px] text-red-300">{speechError}</p>}

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={() => runHybridEngine('generate')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-black font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#CCFF00] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loading ? 'WRITING...' : 'GENERATE REVIEW'}
          </button>

          <button
            type="button"
            disabled={loading || !reviewText.trim()}
            onClick={() => runHybridEngine('improve')}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/25 text-white font-mono text-xs uppercase tracking-wider hover:border-[#CCFF00] hover:text-[#CCFF00] disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            AI POLISH
          </button>

          <button
            type="button"
            onClick={() => {
              copyToClipboardRobust(reviewText)
              setCopied(true)
            }}
            disabled={!reviewText.trim()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-white/25 text-white/80 font-mono text-xs uppercase hover:border-[#CCFF00] hover:text-[#CCFF00] disabled:opacity-40 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#CCFF00]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'COPIED' : 'COPY'}
          </button>

          <button
            type="button"
            onClick={() => {
              setReviewText('')
              setCopied(false)
            }}
            aria-label="Reset review"
            className="p-2.5 border border-white/20 text-white/60 hover:text-white hover:border-white/50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <a
          href={reviewTargetUrl}
          target="_blank"
          rel="noreferrer"
          onClick={handleCopyBeforeOpen}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#CCFF00] text-black font-mono text-xs font-semibold uppercase tracking-widest hover:bg-white transition-colors cursor-pointer"
        >
          COPY &amp; POST ON GOOGLE <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  )
}
