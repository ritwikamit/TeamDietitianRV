export type ReviewLang = 'en' | 'hi'

const EN_LAZY = [
  'v good diet plan by ranbir sir',
  'definetly 5star experience.. no crash diet',
  'osm guidance for fat loss, bcz its all practical',
  'to good.. ghar ka khana aur weight bhi kam',
  'reallly helpful consultation, alot of clarity now',
  'best dietician in chandigarh imo.. simple routine',
  'no starving at all, v happy with progress',
]

const EN_OPENERS = [
  'took online consultaion with ranbir virk last month',
  'started my weight loss journey with team dietitian ranbir virk',
  'was tired of crash diets so tried ranbir sir',
  'friend suggested ranbir sir for fat loss',
  'booked the free consultation from chandigarh',
  'joined bcz my office routine was totally messed up',
]

const EN_DETAILS = [
  'he gives simple ghar ka khana options without cutting favourite foods',
  'the psychology based approach actually helped my late night cravings alot',
  'whatsapp follow ups are v quick and practical',
  'didn have to buy any weird supplements or expensive stuff',
  'portion tips were super easy to follow even with busy workdays',
  'he actually listens to your daily schedule before making the plan',
]

const EN_CLOSINGS = [
  'definetly reccomend to anyone stuck in diet loops',
  '5star guidance throughout..',
  'feeling much lighter and energetic now',
  'really good experience overall',
  'worth it bcz habits actually stick',
  'v polite and genuine advice..',
]

const HI_LAZY = [
  'ranbir sir ka plan bohot badiya h.. ghar ke khane se hi farak pada',
  'v good experience, koi crash diet ni karwate',
  'chandigarh me best lagge mujhe.. 5star guidance',
  'bohot simple routine diya bcz office me time ni milta',
  'definetly mast result mila bina bhookhe rahe',
]

const HI_OPENERS = [
  'last month ranbir virk sir se online consultation li thi',
  'pehle bohot diets try ki par kuch tikta ni tha',
  'dost ke kehne pe team dietitian ranbir virk join kiya',
  'office ki wajah se khana peena sab bigda hua tha',
  'weight management ke liye ranbir sir se baat ki',
]

const HI_DETAILS = [
  'unhone simple dal roti aur ghar ke khane me hi plan set kar diya',
  'late night cravings control karne me bohot help mili',
  'whatsapp pe bhi doubts jaldi clear kar dete h',
  'koi mehenga supplement ya fancy cheez ni mangwayi',
  'routine ke hisab se portions samjhaye jo follow karna aasaan h',
]

const HI_CLOSINGS = [
  'definetly reccomend karunga sabko..',
  '5star experience raha abhi tak',
  'bohot badiya aur practical advice dete h',
  'ab energy bhi kafi achi rehti h din bhar',
  'bina tension ke weight kam ho raha h..',
]

const SLIPS: [RegExp, string][] = [
  [/\bvery\b/g, 'v'],
  [/\bdefinitely\b/g, 'definetly'],
  [/\bbecause\b/g, 'bcz'],
  [/\ba lot\b/g, 'alot'],
  [/\bawesome\b/g, 'osm'],
  [/\brecommend\b/g, 'reccomend'],
]

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function applyHumanSlips(text: string): string {
  let out = text.toLowerCase()
  for (const [pattern, replacement] of SLIPS) {
    if (Math.random() < 0.55) {
      out = out.replace(pattern, replacement)
    }
  }
  return out.trim()
}

const usedInSession = new Set<string>()

export function generateOfflineHumanReview(lang: ReviewLang = 'hi'): string {
  const lazy = lang === 'hi' ? HI_LAZY : EN_LAZY
  const openers = lang === 'hi' ? HI_OPENERS : EN_OPENERS
  const details = lang === 'hi' ? HI_DETAILS : EN_DETAILS
  const closings = lang === 'hi' ? HI_CLOSINGS : EN_CLOSINGS

  for (let attempt = 0; attempt < 12; attempt++) {
    // 20% quick 1-liner, 80% detailed 2-part or 3-part reviews
    const roll = Math.random()
    let candidate = ''
    if (roll < 0.2) {
      candidate = pick(lazy)
    } else if (roll < 0.45) {
      candidate = `${pick(openers)}, ${pick(details)}`
    } else if (roll < 0.65) {
      candidate = `${pick(details)}.. ${pick(closings)}`
    } else {
      candidate = `${pick(openers)}.. ${pick(details)} ${pick(closings)}`
    }

    const final = applyHumanSlips(candidate)
    if (!usedInSession.has(final)) {
      usedInSession.add(final)
      return final
    }
  }

  return applyHumanSlips(`${pick(details)}.. ${pick(closings)}`)
}

const HINGLISH_WORD_MAP: Record<string, string> = {
  बहुत: 'bohot',
  अच्छा: 'achha',
  अच्छी: 'achhi',
  अच्छे: 'achhe',
  नहीं: 'nahi',
  मैं: 'main',
  मेरा: 'mera',
  मेरी: 'meri',
  मेरे: 'mere',
  हैं: 'hain',
  है: 'hai',
  हूँ: 'hu',
  हूं: 'hu',
  था: 'tha',
  थी: 'thi',
  थे: 'the',
  और: 'aur',
  किया: 'kiya',
  दिया: 'diya',
  लिया: 'liya',
  मिला: 'mila',
  मिली: 'mili',
  खाना: 'khana',
  खाने: 'khane',
  घर: 'ghar',
  वजन: 'wajan',
  कम: 'kam',
  रणबीर: 'ranbir',
  विरक: 'virk',
  सर: 'sir',
  डाइट: 'diet',
  प्लान: 'plan',
  बढ़िया: 'badiya',
  मस्त: 'mast',
  कोई: 'koi',
  दिक्कत: 'dikkat',
  मदद: 'madad',
  वजह: 'wajah',
  साथ: 'saath',
  लिए: 'liye',
  से: 'se',
  में: 'me',
  पर: 'par',
  को: 'ko',
  का: 'ka',
  की: 'ki',
  के: 'ke',
  वेट: 'weight',
  लॉस: 'loss',
  फैट: 'fat',
  रिजल्ट: 'result',
  रिजल्ट्स: 'results',
  ऑनलाइन: 'online',
  कंसल्टेशन: 'consultation',
  थैंक: 'thank',
  यू: 'you',
  बेस्ट: 'best',
  सुपर: 'super',
  हेल्दी: 'healthy',
  टेस्टी: 'tasty',
  आसान: 'aasan',
  मुश्किल: 'mushkil',
  हमेशा: 'hamesha',
  बिल्कुल: 'bilkul',
  जरूर: 'zaroor',
  ज़्यादा: 'zyada',
  ज्यादा: 'zyada',
  जल्दी: 'jaldi',
  अभी: 'abhi',
  लेकिन: 'lekin',
  क्योंकि: 'kyunki',
  तो: 'toh',
  भी: 'bhi',
  सब: 'sab',
  कुछ: 'kuch',
  सकते: 'sakte',
  सकता: 'sakta',
  सकती: 'sakti',
  रहा: 'raha',
  रही: 'rahi',
  रहे: 'rahe',
  गया: 'gaya',
  गई: 'gayi',
  हुआ: 'hua',
  हुई: 'hui',
  होता: 'hota',
  होती: 'hoti',
  करते: 'karte',
  करता: 'karta',
  करती: 'karti',
  लगा: 'laga',
  लगी: 'lagi',
  रोटी: 'roti',
  दाल: 'dal',
  सब्जी: 'sabzi',
  चंडीगढ़: 'chandigarh',
  थैंक्यू: 'thank you',
}

export function devanagariToLatin(str: string): string {
  if (!str || !/[\u0900-\u097F]/.test(str)) return str

  // Map common Hindi words first for natural Hinglish spelling
  const wordMapped = str.replace(/[\u0900-\u097F]+/g, (word) => HINGLISH_WORD_MAP[word] ?? word)
  if (!/[\u0900-\u097F]/.test(wordMapped)) return wordMapped.replace(/\s+/g, ' ').toLowerCase()

  const VOWELS: Record<string, string> = {
    अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo', ऋ: 'ri',
    ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', अं: 'an', अः: 'ah', ऑ: 'o',
  }
  const MATRAS: Record<string, string> = {
    'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri',
    'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e',
  }
  const CONSONANTS: Record<string, string> = {
    क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ng',
    च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'ny',
    ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n',
    त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
    प: 'p', फ: 'f', ब: 'b', भ: 'bh', म: 'm',
    य: 'y', र: 'r', ल: 'l', व: 'v',
    श: 'sh', ष: 'sh', स: 's', ह: 'h',
  }

  const text = wordMapped
    .replace(/क़/g, 'q')
    .replace(/ख़/g, 'kh')
    .replace(/ग़/g, 'g')
    .replace(/ज़/g, 'z')
    .replace(/ड़/g, 'd')
    .replace(/ढ़/g, 'dh')
    .replace(/फ़/g, 'f')
    .replace(/क्ष/g, 'ksh')
    .replace(/त्र/g, 'tr')
    .replace(/ज्ञ/g, 'gya')
    .replace(/ऑ/g, 'o')
    .replace(/ॉ/g, 'o')

  let out = ''
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    const next = text[i + 1] || ''
    if (VOWELS[ch]) {
      out += VOWELS[ch]
      continue
    }
    if (CONSONANTS[ch]) {
      const c = CONSONANTS[ch]
      if (next === '्') {
        out += c
        i++
      } else if (MATRAS[next]) {
        out += c + MATRAS[next]
        i++
      } else if (next === 'ं' || next === 'ँ') {
        out += `${c}an`
        i++
      } else if (!next || /[\s.,!?:;\-–—()[\]"']/.test(next)) {
        out += c
      } else if (CONSONANTS[next]) {
        out += `${c}a`
      } else {
        out += c
      }
      continue
    }
    if (MATRAS[ch]) {
      out += MATRAS[ch]
      continue
    }
    if (ch === 'ं' || ch === 'ँ') {
      out += 'n'
      continue
    }
    if (ch === 'ः') {
      out += 'h'
      continue
    }
    if (ch === '्') continue
    out += ch
  }

  return out.replace(/\s+/g, ' ').toLowerCase()
}

export function mergeSpeechChunks(existing: string, incoming: string): string {
  const a = existing.trim()
  const b = incoming.trim()
  if (!a) return b
  if (!b) return a
  if (a === b) return a
  if (b.startsWith(a)) return b

  const aWords = a.split(/\s+/)
  const bWords = b.split(/\s+/)
  const maxOverlap = Math.min(aWords.length, bWords.length)
  for (let overlap = maxOverlap; overlap > 0; overlap--) {
    const aTail = aWords.slice(aWords.length - overlap).join(' ').toLowerCase()
    const bHead = bWords.slice(0, overlap).join(' ').toLowerCase()
    if (aTail === bHead) {
      return `${aWords.slice(0, aWords.length - overlap).join(' ')} ${b}`.trim()
    }
  }
  return `${a} ${b}`.trim()
}

export function copyToClipboardRobust(text: string) {
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    ta.style.left = '-9999px'
    document.body.appendChild(ta)
    ta.focus()
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  } catch {
    // Ignore fallback copy failure
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {})
  }
}
