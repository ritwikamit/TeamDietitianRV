import { Check, Copy, ExternalLink, Mic, MicOff, RotateCcw, Sparkles, Star, Wand2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  copyToClipboardRobust,
  devanagariToLatin,
  generateOfflineHumanReview,
  mergeSpeechChunks,
  type ReviewLang,
} from '../utils/reviewEngine'

const DEFAULT_GOOGLE_WRITE_REVIEW_URL =
  'https://search.google.com/local/writereview?placeid=ChIJJVLTtnvvDzkRZdd_5SK5XV0'

function getGoogleReviewUrl(): string {
  const placeId = import.meta.env.VITE_GOOGLE_PLACE_ID as string | undefined
  if (placeId) {
    return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`
  }
  const customUrl = import.meta.env.VITE_GOOGLE_REVIEW_URL as string | undefined
  if (customUrl) return customUrl

  return DEFAULT_GOOGLE_WRITE_REVIEW_URL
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
  onresult: ((e: { resultIndex?: number; results: ArrayLike<SpeechResultItem> }) => void) | null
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
  const copyTimerRef = useRef<number | null>(null)
  const recRef = useRef<SpeechRec | null>(null)
  const baseTextRef = useRef('')
  const committedRef = useRef('')

  const stopTypewriter = () => {
    if (typeTimerRef.current) {
      window.clearInterval(typeTimerRef.current)
      typeTimerRef.current = null
    }
  }

  const stopVoiceTyping = () => {
    if (recRef.current) {
      recRef.current.stop()
      recRef.current = null
    }
    setListening(false)
  }

  const markCopied = () => {
    setCopied(true)
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2500)
  }

  useEffect(() => {
    return () => {
      stopTypewriter()
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
      recRef.current?.stop()
    }
  }, [])

  // Fast typewriter effect: 2 chars every 12ms
  const streamTypewriter = (fullText: string) => {
    stopTypewriter()
    setReviewText('')
    let idx = 0
    typeTimerRef.current = window.setInterval(() => {
      idx += 2
      setReviewText(fullText.slice(0, idx))
      if (idx >= fullText.length) {
        stopTypewriter()
      }
    }, 12)
  }

  const runHybridEngine = async (action: 'generate' | 'improve') => {
    if (action === 'improve' && !reviewText.trim()) return
    stopVoiceTyping()
    stopTypewriter()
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
      stopVoiceTyping()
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

    stopTypewriter()
    setSpeechError(null)
    setCopied(false)
    baseTextRef.current = reviewText.trim()
    committedRef.current = ''

    const rec = new SpeechCtor()
    rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    rec.continuous = true
    rec.interimResults = true
    rec.maxAlternatives = 1

    rec.onresult = (e) => {
      const startIdx = typeof e.resultIndex === 'number' ? e.resultIndex : 0
      let interimChunk = ''
      for (let i = startIdx; i < e.results.length; i++) {
        const res = e.results[i]
        const raw = res[0]?.transcript ?? ''
        const normalized = devanagariToLatin(raw).toLowerCase().trim()
        if (!normalized) continue
        if (res.isFinal) {
          committedRef.current = mergeSpeechChunks(committedRef.current, normalized)
        } else {
          interimChunk = mergeSpeechChunks(interimChunk, normalized)
        }
      }
      const spoken = mergeSpeechChunks(committedRef.current, interimChunk)
      const combined = mergeSpeechChunks(baseTextRef.current, spoken)
      setReviewText(combined.toLowerCase())
    }

    rec.onerror = (ev) => {
      setListening(false)
      recRef.current = null
      if (ev.error === 'not-allowed') {
        setSpeechError('Microphone permission denied.')
      } else if (ev.error === 'audio-capture') {
        setSpeechError('No microphone detected.')
      } else if (ev.error === 'network') {
        setSpeechError('Network error during voice typing.')
      }
    }
    rec.onend = () => {
      setListening(false)
      recRef.current = null
    }

    recRef.current = rec
    try {
      rec.start()
      setListening(true)
    } catch {
      recRef.current = null
      setSpeechError('Could not start voice typing. Please try again.')
    }
  }

  const handleCopyBeforeOpen = () => {
    stopVoiceTyping()
    let textToCopy = reviewText.trim().toLowerCase()
    if (!textToCopy) {
      textToCopy = generateOfflineHumanReview(lang)
      setReviewText(textToCopy)
    }
    copyToClipboardRobust(textToCopy)
    markCopied()
  }

  const switchLang = (nextLang: ReviewLang) => {
    if (nextLang === lang) return
    stopVoiceTyping()
    setLang(nextLang)
  }

  return (
    <div className="border-2 border-[#FFE8D6] bg-[#FFFFFF] text-[#1A1A1A] shadow-xl p-4 sm:p-8 md:p-10 space-y-5 sm:space-y-6">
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
                className={`w-6 h-6 ${star <= rating ? 'fill-[#FF971D] text-[#FF971D]' : 'text-[#1A1A1A]/25'}`}
              />
            </button>
          ))}
        </div>

        {/* Language Switcher */}
        <div className="inline-flex border border-[#1A1A1A]/20">
          <button
            type="button"
            onClick={() => switchLang('hi')}
            className={`px-3.5 py-1.5 font-mono text-xs uppercase cursor-pointer transition-colors ${
              lang === 'hi' ? 'bg-[#FF971D] text-white font-bold' : 'text-[#1A1A1A]/75 hover:bg-[#FFE8D6]/50 hover:text-[#1A1A1A]'
            }`}
          >
            Hinglish
          </button>
          <button
            type="button"
            onClick={() => switchLang('en')}
            className={`px-3.5 py-1.5 font-mono text-xs uppercase cursor-pointer transition-colors ${
              lang === 'en' ? 'bg-[#FF971D] text-white font-bold' : 'text-[#1A1A1A]/75 hover:bg-[#FFE8D6]/50 hover:text-[#1A1A1A]'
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
          onChange={(e) => {
            stopTypewriter()
            setCopied(false)
            setReviewText(e.target.value.toLowerCase())
          }}
          placeholder="tap 'generate review' or speak/type your experience in your own words..."
          aria-label="Your review text"
          className="w-full bg-[#F9F6F7] border border-[#FFE8D6] p-4 pr-12 text-sm sm:text-base text-[#1A1A1A] placeholder:text-[#1A1A1A]/35 focus:outline-none focus:border-[#FF971D] transition-colors resize-none"
        />
        <button
          type="button"
          onClick={toggleVoiceTyping}
          aria-label={listening ? 'Stop voice typing' : 'Start voice typing'}
          title={listening ? 'Stop voice typing' : 'Voice typing'}
          className={`absolute top-3 right-3 p-2 border transition-colors cursor-pointer ${
            listening
              ? 'border-[#FF971D] bg-[#FF971D] text-white animate-pulse'
              : 'border-[#1A1A1A]/20 text-[#1A1A1A]/70 hover:border-[#FF971D] hover:bg-[#FF971D] hover:text-white'
          }`}
        >
          {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
      </div>

      {listening && (
        <p className="font-mono text-[11px] text-[#FF971D]">
          LISTENING ({lang === 'hi' ? 'HINGLISH' : 'ENGLISH'})... SPEAK NATURALLY
        </p>
      )}
      {speechError && <p className="font-mono text-[11px] font-semibold text-red-600">{speechError}</p>}

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={() => runHybridEngine('generate')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1A1A1A] text-white font-mono text-xs font-bold uppercase tracking-wider hover:bg-[#FF971D] hover:text-white disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loading ? 'WRITING...' : 'GENERATE REVIEW'}
          </button>

          <button
            type="button"
            disabled={loading || !reviewText.trim()}
            onClick={() => runHybridEngine('improve')}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#1A1A1A]/25 text-[#1A1A1A] font-mono text-xs font-semibold uppercase tracking-wider hover:border-[#FF971D] hover:bg-[#FF971D] hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            AI POLISH
          </button>

          <button
            type="button"
            onClick={() => {
              copyToClipboardRobust(reviewText.trim())
              markCopied()
            }}
            disabled={!reviewText.trim()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#1A1A1A]/25 text-[#1A1A1A] font-mono text-xs font-semibold uppercase hover:border-[#FF971D] hover:bg-[#FF971D] hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'COPIED' : 'COPY'}
          </button>

          <button
            type="button"
            onClick={() => {
              stopVoiceTyping()
              stopTypewriter()
              baseTextRef.current = ''
              committedRef.current = ''
              setSpeechError(null)
              setReviewText('')
              setCopied(false)
            }}
            aria-label="Reset review"
            title="Clear review"
            className="p-2.5 border border-[#1A1A1A]/25 text-[#1A1A1A]/75 hover:bg-[#1A1A1A] hover:text-white hover:border-[#1A1A1A] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <a
          href={reviewTargetUrl}
          target="_blank"
          rel="noreferrer"
          onClick={handleCopyBeforeOpen}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FF971D] text-white font-mono text-xs font-bold uppercase tracking-widest hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer"
        >
          COPY &amp; POST ON GOOGLE <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  )
}
