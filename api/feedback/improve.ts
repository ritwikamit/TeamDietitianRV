type Req = {
  method?: string
  headers: Record<string, string | string[] | undefined>
  body?: {
    action?: 'generate' | 'improve'
    lang?: 'en' | 'hi'
    rating?: number
    text?: string
    recentReviews?: string[]
  }
}

type Res = {
  status: (code: number) => Res
  json: (data: unknown) => void
}

// Sliding-window IP rate limiter (20 requests / 60s)
const ipHits = new Map<string, number[]>()
function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const windowStart = now - 60_000
  const hits = (ipHits.get(ip) ?? []).filter((t) => t > windowStart)
  if (hits.length >= 20) return true
  hits.push(now)
  ipHits.set(ip, hits)
  return false
}

const PERSPECTIVES = [
  'a busy corporate employee who struggled with late dinners and skipping breakfast',
  'a college student in chandigarh wanting practical hostel/home food balance',
  'a gym-goer who wanted sustainable fat loss without giving up roti and dal',
  'a working parent who needed simple family-friendly meal ideas',
  'an online consultation client who appreciated easy whatsapp follow-ups',
  'a first-time dieter tired of crash diets who liked the psychology-based approach',
  'someone lazy typing a super short 5-7 word review from their phone',
]

const LENGTH_MODES = [
  'short 1-liner (12 to 18 words, casual mobile text)',
  'relaxed 2-part thought joined by .. or a comma (20 to 30 words)',
  'relaxed 2-part thought joined by .. or a comma (22 to 32 words)',
  'casual detailed note with 2-3 specific observations about meals, routine, and guidance (28 to 44 words)',
  'casual detailed note with 2-3 specific observations about fat loss, whatsapp support, and habits (30 to 46 words)',
]

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const forwarded = req.headers['x-forwarded-for']
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim() || 'unknown'
  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Rate limit exceeded' })
  }

  const apiKey = process.env.ReviewBotTeamDietitianRV || process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    return res.status(503).json({ error: 'AI key not configured' })
  }

  const { action = 'generate', lang = 'hi', rating = 5, text = '', recentReviews = [] } = req.body ?? {}
  const perspective = PERSPECTIVES[Math.floor(Math.random() * PERSPECTIVES.length)]
  const lengthMode = LENGTH_MODES[Math.floor(Math.random() * LENGTH_MODES.length)]
  const nonce = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

  const systemPrompt = `You write ultra-authentic, organic Google Maps reviews for "Dietitian Ranbir Virk" (Team Dieticial, Chandigarh, India — sustainable weight loss, psychology-based fat loss, practical home-cooked Indian meals, online & whatsapp consultations, 1000+ clients helped).

STRICT RULES:
1. OUTPUT ONLY LOWERCASE / SMALL LETTERS. Never capitalize the first letter of sentences or proper nouns.
2. NEVER follow a fixed template or predictable structure. Start unpredictably (mid-thought, with a detail, with a quick reaction, or a casual thank you).
3. INTENTIONAL HUMAN SLIPS: Naturally include 1 to 3 realistic smartphone typos or texting shorthand (like: v good, definetly, to good, alot, bcz, coz, osm, 5star, reallly, reccomend, consultaion, bohot, badiya, ni, thoda).
4. NO CORPORATE BUZZWORDS: Never use words like "seamless", "transformative", "exceptional", "comprehensive", "personalized journey", or "highly recommend".
5. SCRIPT: Use English alphabet (Latin script) ONLY. ${
    lang === 'hi'
      ? 'Write in natural conversational Hinglish using small English letters (e.g. "ranbir sir ka diet plan bohot badiya h, ghar ke khane se hi weight kam hua..").'
      : 'Write in casual everyday Indian English using small letters.'
  }
6. Output ONLY the raw review text string (no quotes, no JSON, no markdown).`

  const userPrompt =
    action === 'improve' && text.trim()
      ? `Polish this ${rating}-star draft lightly while keeping its exact lowercase casual phone-text tone, natural typos, and original meaning. Draft: "${text.trim()}"`
      : `Write 1 completely unique ${rating}-star review (nonce: ${nonce}) from the perspective of ${perspective}. Length/style: ${lengthMode}. Do NOT resemble any of these recent reviews: ${JSON.stringify(
          recentReviews.slice(-5)
        )}`

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://teamdietitianrv.vercel.app',
        'X-Title': 'Dietitian Ranbir Virk Review Assistant',
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        temperature: action === 'improve' ? 0.45 : 1.05,
        max_tokens: 110,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    })

    if (!response.ok) {
      return res.status(502).json({ error: 'Upstream AI error' })
    }

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[]
    }
    const raw = data.choices?.[0]?.message?.content?.trim() ?? ''
    const cleaned = raw.replace(/^["'`]+|["'`]+$/g, '').toLowerCase()
    if (!cleaned) {
      return res.status(502).json({ error: 'Empty AI response' })
    }

    return res.status(200).json({ review: cleaned, source: 'ai' })
  } catch {
    return res.status(502).json({ error: 'Network error' })
  }
}
