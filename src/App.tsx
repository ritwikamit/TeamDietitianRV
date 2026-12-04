import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, ExternalLink, MapPin, Phone, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react'
import { AboutModal } from './components/AboutModal'
import { AppointmentModal } from './components/AppointmentModal'
import { AutoPlayVideoCard } from './components/AutoPlayVideoCard'
import { BlurReveal } from './components/BlurReveal'
import { BrandLogo } from './components/BrandLogo'
import { CookieBanner } from './components/CookieBanner'
import { InfoDrawer, type DrawerSection } from './components/InfoDrawer'
import { LegalModal, type LegalDocType } from './components/LegalModal'
import { Preloader } from './components/Preloader'
import { ReviewBooster } from './components/ReviewBooster'
import { ReviewStandee } from './components/ReviewStandee'
import { ScrollToTop } from './components/ScrollToTop'
import { FacebookIcon, InstagramIcon, ThreadsIcon, WhatsAppIcon } from './components/SocialIcons'
import { buildWhatsAppUrl, WHATSAPP_DIRECT } from './utils/whatsapp'

const ParticleBackground = lazy(() =>
  import('./components/ParticleBackground').then((m) => ({ default: m.ParticleBackground }))
)

const ROTATING_WORDS = ['EVERYDAY', 'BALANCE', 'STRONGER'] as const
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
const BIO_TEXT =
  "Healthy eating doesn't have to mean giving up everything you enjoy. Explore nutrition guidance that fits real life, and take your next step towards habits you can keep."

type ServiceId = 'everyday-nutrition' | 'weight-management' | 'fitness-nutrition'
type InsightFilter = 'ALL' | 'EVERYDAY MEALS' | 'HABITS' | 'ROUTINES'

const SERVICES = [
  {
    id: 'everyday-nutrition' as ServiceId,
    tag: '01 // EVERYDAY ROUTINES',
    title: 'EVERYDAY NUTRITION',
    goalPrompt: 'Make food choices feel a little simpler.',
    summary:
      'A practical starting point for people looking to make more balanced food choices and build routines around everyday life.',
    details:
      'Focuses on realistic meal structure around home-cooked Indian food, work hours, and family schedules—without rigid rules.',
  },
  {
    id: 'weight-management' as ServiceId,
    tag: '02 // BALANCED APPROACH',
    title: 'WEIGHT MANAGEMENT',
    goalPrompt: 'Explore a balanced approach without quick-fix promises.',
    summary:
      'Explore food habits and realistic goals in a supportive setting. No promises of a particular weight or timeline.',
    details:
      'Built around sustainable portions, mindful eating, and consistent daily habits rather than crash diets or temporary restrictions.',
  },
  {
    id: 'fitness-nutrition' as ServiceId,
    tag: '03 // ACTIVE LIFESTYLE',
    title: 'FITNESS NUTRITION',
    goalPrompt: 'Learn how eating habits can fit alongside an active routine.',
    summary:
      'Explore how food choices, meal routines and activity can work together to support an active lifestyle.',
    details:
      'Supports everyday energy and recovery around walking, strength training, or active routines using familiar foods.',
  },
]

const STEPS = [
  { num: '01', title: 'SAY HELLO', desc: 'Tell us how you would like to be contacted on WhatsApp.' },
  { num: '02', title: 'TALK THROUGH YOUR GOALS', desc: 'Discuss your routine and what you would like to work on during a consultation.' },
  { num: '03', title: 'FIND YOUR NEXT STEP', desc: 'Explore suitable options with Ranbir Virk that fit your everyday life.' },
]

const INSIGHTS = [
  {
    id: 'balanced-meal',
    category: 'EVERYDAY MEALS' as const,
    readTime: '3 MIN READ',
    title: 'BUILDING A BALANCED INDIAN MEAL',
    excerpt: 'How dal, roti or rice, sabzi, paneer or curd, and fresh salad come together without overcomplicating your kitchen.',
    body: 'A balanced meal does not require exotic ingredients. Pairing a familiar protein source like dal, paneer, curd, or eggs with seasonal vegetables, whole grains, and mindful portions creates steady energy that fits right into your home routine.',
  },
  {
    id: 'busy-days',
    category: 'ROUTINES' as const,
    readTime: '4 MIN READ',
    title: 'PLANNING MEALS FOR BUSY DAYS',
    excerpt: 'Simple prep habits that keep workday breakfasts and lunches realistic when your schedule is packed.',
    body: 'When workdays get hectic, skipping meals often leads to rushed convenience choices later. Keeping a few staple ingredients prepped—soaked oats, washed greens, or portioned paneer—makes a balanced breakfast or packed lunch take minutes.',
  },
  {
    id: 'nutrition-advice',
    category: 'HABITS' as const,
    readTime: '3 MIN READ',
    title: 'MAKING SENSE OF NUTRITION ADVICE',
    excerpt: 'Why extreme rules rarely last, and how to focus on consistency over perfection.',
    body: 'Conflicting nutrition trends can make everyday eating feel exhausting. Instead of chasing short-term restrictions, focus on repeatable habits you can maintain across workdays, weekends, and family meals.',
  },
  {
    id: 'fit-routine',
    category: 'HABITS' as const,
    readTime: '3 MIN READ',
    title: 'CREATING HABITS THAT FIT YOUR ROUTINE',
    excerpt: 'You do not have to change everything overnight. Start with one choice that feels achievable today.',
    body: 'Lasting progress comes from small, manageable adjustments—like adding a serving of vegetables to lunch, staying hydrated through the afternoon, or setting a consistent meal rhythm that respects your workday.',
  },
]

const FAQS = [
  {
    q: 'Do I have to give up roti, rice, or chai to lose weight?',
    a: 'No. Your plan is built around everyday home-cooked Indian meals—dal, roti, rice, sabzi, paneer, curd, and your regular chai—so you never have to cook separate fancy meals or starve.',
  },
  {
    q: 'How do online consultations and WhatsApp follow-ups work?',
    a: 'All consultations are available online. After your session, you get practical WhatsApp support (+91 79865 07960) for meal doubts, eating-out swaps, and travel adjustments.',
  },
  {
    q: 'Do you recommend fat burners, shakes, or expensive supplements?',
    a: 'Never. We focus on sustainable, psychology-based fat loss using real kitchen food and realistic daily habits—not temporary powders, pills, or crash diets.',
  },
  {
    q: 'Can you help with PCOD/PCOS, thyroid, or desk-job weight gain?',
    a: 'Yes. Meal structure, portions, and craving habits are tailored around your work schedule, sleep, and lifestyle goals. (For medical diagnosis or medication, please continue care with your doctor.)',
  },
  {
    q: 'How do I book an appointment and check consultation plans?',
    a: 'Click "Book Appointment" in the top bar or message us directly on WhatsApp (+91 79865 07960) to view current consultation options and pick a convenient time slot.',
  },
]

const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/fit.ranbir/',
  facebook: 'https://www.facebook.com/profile.php?id=61571903441272&ref=PROFILE_EDIT_xav_ig_profile_page_web#',
  threads: 'https://www.threads.com/@fit.ranbir',
  googleForm:
    'https://docs.google.com/forms/d/e/1FAIpQLSc2GvfCpdKxSiTy4tEkMQud0JZTHTP3y2VqpyTo7hMblvCXtg/viewform',
  maps: 'https://www.google.com/maps/place/Team+Dietitian+Ranbir+Virk/@30.6776756,76.7238973,17z/data=!3m1!4b1!4m6!3m5!1s0x390fef7bb6d35225:0x5d5db922e57fd765!8m2!3d30.6776756!4d76.7238973!16s%2Fg%2F11w_nbyhc9?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D',
  mapsEmbed: 'https://maps.google.com/maps?q=30.6776756,76.7238973&z=16&output=embed',
  phone: 'tel:+917986507960',
}

const INFORMATIVE_VIDEOS = [
  { id: 'DZ92-rfhpDi', label: 'Informative // 01' },
  { id: 'DaDYX9CBNEg', label: 'Informative // 02' },
  { id: 'DcNlwj9Rl_h', label: 'Informative // 03' },
  { id: 'DfuQX11BmvY', label: 'Informative // 04' },
]

const DIET_VIDEOS = [
  { id: 'Dac6tvUMt-f', label: 'Diet Guide // 01', src: '/videos/opt/Dac6tvUMt-f.mp4' },
  { id: 'DaaYOvgtoGg', label: 'Diet Guide // 02', src: '/videos/opt/DaaYOvgtoGg.mp4' },
  { id: 'DZ91BiKtSgc', label: 'Diet Guide // 03', src: '/videos/opt/DZ91BiKtSgc.mp4' },
  { id: 'DfuQX11BmvY', label: 'Diet Guide // 04', src: '/videos/opt/DfuQX11BmvY.mp4' },
]

const TRANSFORMATION_SLIDES = [
  {
    id: 'Da4U8QEx4Ep',
    type: 'video' as const,
    tag: '01 // TRANSFORMATION REEL',
    title: 'PSYCHOLOGY-BASED FAT LOSS IN ACTION',
    focus: 'Sustainable Routine & Mindful Eating',
    summary:
      'Consistent home-cooked meals, realistic portion awareness, and mindset shifts that stick without crash dieting.',
    highlights: ['Home-cooked Indian meals', 'Zero extreme restrictions', 'Long-term habit building'],
    url: 'https://www.instagram.com/reel/Da4U8QEx4Ep/',
  },
  {
    id: 'BbE5pLlgBFg',
    type: 'post' as const,
    tag: '02 // CLIENT JOURNEY',
    title: 'SUSTAINABLE LIFESTYLE SHIFT',
    focus: 'Everyday Nutrition & Consistency',
    summary:
      'Built around simple daily meal structure and steady progress rather than temporary quick-fix plans.',
    highlights: ['Balanced daily portions', 'Workday meal planning', 'Practical food swaps'],
    url: 'https://www.instagram.com/p/BbE5pLlgBFg/',
  },
  {
    id: 'BbMWznTgSOA',
    type: 'post' as const,
    tag: '03 // CLIENT JOURNEY',
    title: 'REAL FOOD, REAL PROGRESS',
    focus: 'Balanced Meals Without Deprivation',
    summary:
      'Demonstrating how familiar Indian staples support sustainable fat loss when paired with the right routine.',
    highlights: ['No favorite foods cut out', 'Clear weekly check-ins', 'Sustainable energy levels'],
    url: 'https://www.instagram.com/p/BbMWznTgSOA/',
  },
  {
    id: 'BpG9IvYAspK',
    type: 'post' as const,
    tag: '04 // CLIENT JOURNEY',
    title: 'HABIT-FIRST TRANSFORMATION',
    focus: 'Mindset & Portion Awareness',
    summary:
      'Focused on breaking the start-over cycle through psychology-based coaching and realistic daily habits.',
    highlights: ['Psychology-based approach', 'Flexible social eating', 'Steady routine adherence'],
    url: 'https://www.instagram.com/p/BpG9IvYAspK/',
  },
  {
    id: 'DFpuvXLNQTN',
    type: 'post' as const,
    tag: '05 // CLIENT JOURNEY',
    title: 'BUSY SCHEDULE, BALANCED ROUTINE',
    focus: 'Practical Workday Nutrition',
    summary:
      'Structured around packed workdays with simple prep habits and zero complicated recipes.',
    highlights: ['Quick breakfast routines', 'Balanced lunchboxes', 'Stress-free tracking'],
    url: 'https://www.instagram.com/p/DFpuvXLNQTN/',
  },
  {
    id: 'DcgvCbJmVQH',
    type: 'post' as const,
    tag: '06 // CLIENT JOURNEY',
    title: 'CONFIDENT, LASTING WELLBEING',
    focus: 'Long-Term Maintenance',
    summary:
      'Building confidence around food choices so healthy habits stay effortless long after the initial goal.',
    highlights: ['Sustainable maintenance', '1-on-1 guidance', 'Real-life flexibility'],
    url: 'https://www.instagram.com/p/DcgvCbJmVQH/',
  },
]

function ScrambleText({ text }: { text: string }) {
  const [display, setDisplay] = useState(text)

  useEffect(() => {
    let frame = 0
    const totalFrames = 18
    const id = window.setInterval(() => {
      frame += 1
      const resolvedCount = Math.floor((frame / totalFrames) * text.length)
      const next = text
        .split('')
        .map((char, idx) => (idx < resolvedCount ? char : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]))
        .join('')
      setDisplay(next)
      if (frame >= totalFrames) {
        window.clearInterval(id)
        setDisplay(text)
      }
    }, 35)
    return () => window.clearInterval(id)
  }, [text])

  return <span>{display}</span>
}

export function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname)
  const [wordIndex, setWordIndex] = useState(0)
  const [bioKey, setBioKey] = useState(0)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerSection, setDrawerSection] = useState<DrawerSection>('MENU')
  const [navVisible, setNavVisible] = useState(true)

  const [selectedGoal, setSelectedGoal] = useState<ServiceId>('everyday-nutrition')
  const [transformIdx, setTransformIdx] = useState(0)
  const [insightFilter, setInsightFilter] = useState<InsightFilter>('ALL')
  const [activeArticle, setActiveArticle] = useState<(typeof INSIGHTS)[number] | null>(null)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [appointmentOpen, setAppointmentOpen] = useState(false)
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [interest, setInterest] = useState<string>('everyday-nutrition')
  const [consent, setConsent] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null)

  useEffect(() => {
    const wordTimer = window.setInterval(() => setWordIndex((p) => (p + 1) % ROTATING_WORDS.length), 4000)
    const bioTimer = window.setInterval(() => setBioKey((p) => p + 1), 7000)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveArticle(null)
        setLegalDoc(null)
        setAboutOpen(false)
        setAppointmentOpen(false)
      }
    }
    let lastY = window.scrollY
    const onScroll = () => {
      const currentY = window.scrollY
      const inHero = currentY < window.innerHeight * 0.75
      if (inHero) {
        setNavVisible(true)
      } else if (currentY > lastY + 4) {
        setNavVisible(false)
      } else if (currentY < lastY - 4) {
        setNavVisible(true)
      }
      lastY = currentY
    }
    const onPopState = () => setPathname(window.location.pathname)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('popstate', onPopState)
    return () => {
      window.clearInterval(wordTimer)
      window.clearInterval(bioTimer)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('popstate', onPopState)
    }
  }, [])

  const isReviewPage = pathname === '/review' || pathname === '/reviews'

  useEffect(() => {
    document.title = isReviewPage
      ? 'Leave a Review — Team Dietitian Ranbir Virk'
      : 'Team Dietitian Ranbir Virk | Sustainable & Psychology-Based Nutrition'
  }, [isReviewPage])

  const navigate = (to: string) => {
    window.history.pushState({}, '', to)
    setPathname(to)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeGoal = SERVICES.find((s) => s.id === selectedGoal) ?? SERVICES[0]
  const activeSlide = TRANSFORMATION_SLIDES[transformIdx]
  const filteredInsights = insightFilter === 'ALL' ? INSIGHTS : INSIGHTS.filter((i) => i.category === insightFilter)

  const openDrawer = (section: DrawerSection) => {
    setDrawerSection(section)
    setDrawerOpen(true)
  }

  const jumpToEnquiry = (serviceId: string) => {
    setInterest(serviceId)
    setSubmittedUrl(null)
    setFormError(null)
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!name.trim()) return setFormError('Enter your name.')
    const c = contact.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c) && !/^[+\d\s()-]{7,}$/.test(c)) {
      return setFormError('Enter a valid email address or phone number.')
    }
    if (!consent) return setFormError('Please confirm that we may contact you.')
    setFormError(null)
    const waUrl = buildWhatsAppUrl(name.trim(), c, interest)
    setSubmittedUrl(waUrl)
    window.open(waUrl, '_blank', 'noopener,noreferrer')
  }

  if (isReviewPage) {
    return (
      <div className="relative min-h-screen bg-[#FF971D] text-white font-sans overflow-x-hidden flex flex-col">
        <Suspense fallback={null}>
        <ParticleBackground />
      </Suspense>
        <header className="relative z-40 px-4 sm:px-6 md:px-12 py-5 flex items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault()
              navigate('/')
            }}
            aria-label="Back to Dietitian Ranbir Virk Home"
          >
            <BrandLogo />
          </a>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault()
              navigate('/')
            }}
            className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-widest uppercase px-4 py-2.5 border-2 border-white text-white hover:bg-white hover:text-[#FF971D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> HOME
          </a>
        </header>

        <main className="relative z-20 flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 md:px-12 py-12 md:py-20">
          <BlurReveal className="mb-10">
            <p className="font-mono text-xs tracking-widest text-[#FFE8D6] uppercase">CLIENT FEEDBACK // GOOGLE REVIEW</p>
            <h1 className="font-display text-4xl sm:text-5xl md:text-7xl uppercase mt-2 leading-[0.95]">
              SHARE YOUR EXPERIENCE.
            </h1>
            <p className="text-white/85 mt-3 text-sm sm:text-base max-w-2xl">
              Generate or speak your honest review for Dietitian Ranbir Virk in English or Hinglish, then copy &amp;
              post directly to Google.
            </p>
          </BlurReveal>
          <ReviewBooster />
          <ReviewStandee />
        </main>

        <footer className="relative z-20 border-t border-[#FFE8D6] bg-[#FF971D] py-8 text-center">
          <p className="font-mono text-xs text-white/75">© 2026 Dietitian | Ranbir Virk. All Rights Reserved.</p>
        </footer>
        <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
        <CookieBanner onOpenPolicy={() => setLegalDoc('cookies')} />
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-[#FF971D] text-white font-sans overflow-x-hidden">
      <Preloader />
      <Suspense fallback={null}>
        <ParticleBackground />
      </Suspense>

      {/* Transparent Auto-Hiding Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 bg-transparent transition-transform duration-300 ${
          navVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="px-3 sm:px-6 md:px-12 py-3.5 sm:py-5 flex items-center justify-between gap-2">
          <a href="#top" aria-label="Ranbir Virk Home" className="min-w-0 shrink">
            <BrandLogo />
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8 font-mono text-xs font-bold tracking-widest">
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="text-white/85 hover:text-[#FFE8D6] transition-colors cursor-pointer"
            >
              ABOUT
            </button>
            <a href="#transformations" className="text-white/85 hover:text-[#FFE8D6] transition-colors">
              TRANSFORMATIONS
            </a>
            <a href="#services" className="text-white/85 hover:text-[#FFE8D6] transition-colors">
              SERVICES
            </a>
            <a href="#faq" className="text-white/85 hover:text-[#FFE8D6] transition-colors">
              FAQ
            </a>
            <a
              href="/review"
              onClick={(e) => {
                e.preventDefault()
                navigate('/review')
              }}
              className="text-white/85 hover:text-[#FFE8D6] transition-colors"
            >
              REVIEWS
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openDrawer('MENU')}
              className="md:hidden font-mono text-[10px] sm:text-[11px] tracking-wider sm:tracking-widest uppercase px-2 sm:px-2.5 py-1.5 sm:py-2 border border-[#FF971D]/40 text-white hover:border-[#FF971D] hover:text-[#FFE8D6] cursor-pointer"
            >
              MENU
            </button>
            <button
              type="button"
              onClick={() => setAppointmentOpen(true)}
              className="inline-flex items-center gap-1 sm:gap-2 font-mono text-[10px] sm:text-xs font-bold tracking-wider sm:tracking-widest uppercase px-2.5 sm:px-4 py-1.5 sm:py-2.5 border-2 border-white text-white hover:bg-white hover:text-[#FF971D] transition-colors cursor-pointer whitespace-nowrap"
            >
              <WhatsAppIcon className="w-3 h-3 sm:w-4 sm:h-4 shrink-0" />
              BOOK APPOINTMENT
            </button>
          </div>
        </div>
      </header>

      {/* SECTION 1: Hero */}
      <section id="top" className="relative min-h-[100svh] overflow-hidden flex flex-col justify-center pt-16 sm:pt-20">
        <div className="pointer-events-auto absolute inset-x-0 bottom-0 z-10 h-[92svh] sm:h-[92vh] md:h-[96vh] lg:h-[100vh] w-full sm:max-w-5xl sm:left-1/2 sm:-translate-x-1/2 flex items-end justify-center">
          <img
            src="/images/trans.webp"
            alt="Team Dietitian Ranbir Virk"
            fetchPriority="high"
            className="h-full w-full sm:w-auto object-cover object-top sm:object-contain sm:object-bottom brightness-95 grayscale contrast-125 drop-shadow-[0_25px_50px_rgba(0,0,0,0.65)] hover:scale-[1.04] transition-transform duration-700 ease-out"
          />
        </div>

        <main className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 text-center pointer-events-none pb-12 sm:pb-0">
          <h1 className="font-display uppercase leading-[0.88] tracking-tight select-none">
            <span className="block text-stroke-white text-[22px] sm:text-[36px] md:text-[52px] lg:text-[70px]">
              BETTER EATING. HEALTHIER
            </span>
            <span className="block text-[#FFFFFF] [text-shadow:0_4px_24px_rgba(0,0,0,0.22)] text-[56px] sm:text-[96px] md:text-[135px] lg:text-[180px]">
              <ScrambleText text={ROTATING_WORDS[wordIndex]} />
            </span>
          </h1>

          <p
            key={bioKey}
            className="mt-4 sm:mt-6 max-w-[92vw] sm:max-w-xl text-xs sm:text-base text-white font-sans font-medium leading-relaxed bg-black/25 backdrop-blur-md border border-white/30 px-4 sm:px-5 py-2.5 rounded shadow-lg"
          >
            {BIO_TEXT.split('').map((char, index) => (
              <motion.span
                key={`${bioKey}-${index}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.02, duration: 0.05 }}
              >
                {char}
              </motion.span>
            ))}
          </p>
        </main>

        <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-30 overflow-hidden pb-1">
          <div className="animate-marquee whitespace-nowrap font-display text-4xl sm:text-7xl md:text-8xl uppercase tracking-wider text-stroke-marquee">
            <span className="pr-8">TEAM DIETITIAN RANBIR VIRK // NUTRITION, ONE DAY AT A TIME //</span>
            <span className="pr-8" aria-hidden="true">
              TEAM DIETITIAN RANBIR VIRK // NUTRITION, ONE DAY AT A TIME //
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 2: About & Philosophy */}
      <section id="about" className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 md:px-12 py-14 sm:py-20 md:py-24 border-t border-[#FFE8D6]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="overflow-hidden border border-[#FFE8D6] bg-[#F9F6F7] aspect-[4/3]">
              <img
                src="/images/indian-meal.webp"
                alt="Balanced home-style Indian meal with dal, roti, rice, paneer, vegetables, salad, and curd"
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <BlurReveal>
              <p className="font-mono text-sm sm:text-base font-bold tracking-widest text-[#FFE8D6] uppercase">01 // DIETITIAN RANBIR VIRK</p>
              <h2 className="font-display text-4xl md:text-6xl uppercase leading-[0.95] mt-2">
                FOOD SHOULD FIT YOUR LIFE, NOT THE OTHER WAY AROUND.
              </h2>
            </BlurReveal>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="border border-[#FFE8D6] bg-[#FFFFFF] p-3.5 shadow-sm">
                <p className="font-display text-2xl text-[#FF971D]">1000+</p>
                <p className="font-mono text-[11px] font-semibold text-[#1A1A1A]/75 uppercase">Clients Helped</p>
              </div>
              <div className="border border-[#FFE8D6] bg-[#FFFFFF] p-3.5 shadow-sm">
                <p className="font-display text-lg text-[#1A1A1A]">SUSTAINABLE</p>
                <p className="font-mono text-[11px] font-semibold text-[#1A1A1A]/75 uppercase">Weight Loss</p>
              </div>
              <div className="border border-[#FFE8D6] bg-[#FFFFFF] p-3.5 shadow-sm">
                <p className="font-display text-lg text-[#1A1A1A]">PSYCHOLOGY</p>
                <p className="font-mono text-[11px] font-semibold text-[#1A1A1A]/75 uppercase">Based Fat Loss</p>
              </div>
            </div>
            <p className="text-white/90 leading-relaxed">
              Between work, family and everything else, looking after yourself can feel like another thing on the to-do
              list. Start with small, realistic changes. Find an approach to food that feels manageable, enjoyable and
              right for your routine.
            </p>
            <a
              href={SOCIAL_LINKS.maps}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-mono text-xs text-white/85 hover:text-[#FFE8D6] transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#FFE8D6]" /> CHANDIGARH, INDIA <ExternalLink className="w-3 h-3" />
            </a>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={SOCIAL_LINKS.googleForm}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs font-bold px-4 py-2.5 bg-[#FFFFFF] text-[#FF971D] hover:bg-[#FFE8D6] transition-colors shadow-sm"
              >
                BOOK FREE ONLINE CONSULTATION <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="inline-flex items-center gap-2 font-mono text-xs px-4 py-2.5 border border-[#FFE8D6] hover:border-[#FF971D] hover:text-[#FFE8D6] transition-colors"
              >
                <InstagramIcon className="w-4 h-4" /> INSTAGRAM
              </a>
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="inline-flex items-center gap-2 font-mono text-xs px-4 py-2.5 border border-[#FFE8D6] hover:border-[#FF971D] hover:text-[#FFE8D6] transition-colors"
              >
                <FacebookIcon className="w-4 h-4" /> FACEBOOK
              </a>
              <a
                href={WHATSAPP_DIRECT}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="inline-flex items-center gap-2 font-mono text-xs px-4 py-2.5 border border-[#FF971D]/60 text-[#FFE8D6] hover:bg-[#FF971D] hover:text-black transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" /> WHATSAPP
              </a>
              <a
                href={SOCIAL_LINKS.phone}
                className="inline-flex items-center gap-2 font-mono text-xs px-4 py-2.5 border border-[#FFE8D6] hover:border-[#FF971D] hover:text-[#FFE8D6] transition-colors"
              >
                <Phone className="w-3.5 h-3.5" /> +91 79865 07960
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2.5: Auto-Playing Informative & Diet Videos */}
      <section id="videos" className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 md:px-12 py-14 sm:py-20 md:py-24 border-t border-[#FFE8D6] space-y-12">
        <div>
          <BlurReveal>
            <p className="font-mono text-sm sm:text-base font-bold tracking-widest text-[#FFE8D6] uppercase">02 // INFORMATIVE VIDEOS</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-6xl uppercase mt-2">NUTRITION INSIGHTS IN MOTION.</h2>
          </BlurReveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-6 sm:mt-8">
            {INFORMATIVE_VIDEOS.map((v) => (
              <AutoPlayVideoCard key={v.id} src={`/videos/opt/${v.id}.mp4`} label={v.label} />
            ))}
          </div>
        </div>

        <div>
          <p className="font-mono text-sm sm:text-base font-bold tracking-widest text-[#FFE8D6] uppercase">02B // DIET VIDEOS</p>
          <h3 className="font-display text-2xl sm:text-3xl md:text-5xl uppercase mt-2">PRACTICAL MEAL GUIDES.</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-6 sm:mt-8">
            {DIET_VIDEOS.map((v) => (
              <AutoPlayVideoCard key={v.id} src={v.src} label={v.label} />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2.75: Client Transformations Carousel */}
      <section id="transformations" className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-16 border-t border-[#FFE8D6]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <BlurReveal>
            <p className="font-mono text-sm sm:text-base font-bold tracking-widest text-[#FFE8D6] uppercase">02C // CLIENT TRANSFORMATIONS</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl uppercase mt-1.5">REAL PEOPLE. REAL RESULTS.</h2>
            <p className="text-white/90 mt-1 text-xs sm:text-sm">
              1000+ clients helped with sustainable, psychology-based nutrition.
            </p>
          </BlurReveal>

          <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
            <span className="font-mono text-xs font-semibold text-white mr-1">
              0{transformIdx + 1} / 0{TRANSFORMATION_SLIDES.length}
            </span>
            <button
              type="button"
              aria-label="Previous transformation"
              onClick={() =>
                setTransformIdx((prev) => (prev - 1 + TRANSFORMATION_SLIDES.length) % TRANSFORMATION_SLIDES.length)
              }
              className="w-11 h-11 flex items-center justify-center border border-white/60 text-white hover:bg-white hover:text-[#FF971D] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next transformation"
              onClick={() => setTransformIdx((prev) => (prev + 1) % TRANSFORMATION_SLIDES.length)}
              className="w-11 h-11 flex items-center justify-center border border-white bg-[#FFFFFF] text-[#FF971D] hover:bg-[#FFE8D6] transition-colors cursor-pointer shadow-sm"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center border-2 border-[#FFE8D6] bg-[#FFFFFF] text-[#1A1A1A] p-4 sm:p-6 shadow-xl">
          <div className="md:col-span-4 flex justify-center">
            <div className="w-full max-w-[230px] sm:max-w-[260px] max-h-[340px] sm:max-h-[400px] overflow-hidden">
              {activeSlide.type === 'video' ? (
                <AutoPlayVideoCard src={`/transformations/opt/${activeSlide.id}.mp4`} label={activeSlide.tag} />
              ) : (
                <div className="relative aspect-[4/5] bg-[#F9F6F7] border border-[#FFE8D6] overflow-hidden">
                  <img
                    src={`/transformations/${activeSlide.id}.webp`}
                    alt={activeSlide.title}
                    loading="lazy"
                    className="w-full h-full object-contain bg-black"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-8 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <span className="font-mono text-xs sm:text-sm font-bold text-[#FF971D] uppercase tracking-widest">{activeSlide.tag}</span>
              <h3 className="font-display text-2xl sm:text-3xl md:text-4xl uppercase leading-tight text-[#1A1A1A]">{activeSlide.title}</h3>
              <p className="font-mono text-xs text-[#1A1A1A]/70 uppercase tracking-wider">
                FOCUS: <span className="text-[#1A1A1A] font-semibold">{activeSlide.focus}</span>
              </p>
              <p className="text-[#1A1A1A]/85 text-sm sm:text-base leading-relaxed">{activeSlide.summary}</p>

              <ul className="space-y-1.5 pt-1">
                {activeSlide.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs sm:text-sm text-[#1A1A1A] font-mono">
                    <CheckCircle2 className="w-4 h-4 text-[#FF971D] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 space-y-4">
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={activeSlide.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-mono text-xs font-semibold px-4 py-2.5 border border-[#FF971D] text-[#FF971D] hover:bg-[#FF971D] hover:text-white transition-colors"
                >
                  VIEW ORIGINAL POST <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={SOCIAL_LINKS.googleForm}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-mono text-xs font-bold px-4 py-2.5 bg-[#FF971D] text-white hover:bg-[#1A1A1A] transition-colors"
                >
                  BOOK FREE CONSULTATION <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#FFE8D6]">
                <div className="flex items-center gap-1.5">
                  {TRANSFORMATION_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`Go to transformation ${idx + 1}`}
                      onClick={() => setTransformIdx(idx)}
                      className={`h-1.5 transition-all cursor-pointer ${
                        idx === transformIdx ? 'w-7 bg-[#FF971D]' : 'w-2.5 bg-[#FFE8D6] hover:bg-[#FF971D]/60'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    aria-label="Previous transformation"
                    onClick={() =>
                      setTransformIdx((prev) => (prev - 1 + TRANSFORMATION_SLIDES.length) % TRANSFORMATION_SLIDES.length)
                    }
                    className="w-11 h-11 flex items-center justify-center border border-[#1A1A1A]/20 text-[#1A1A1A] hover:border-[#FF971D] hover:text-[#FF971D] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next transformation"
                    onClick={() => setTransformIdx((prev) => (prev + 1) % TRANSFORMATION_SLIDES.length)}
                    className="w-11 h-11 flex items-center justify-center border border-[#FF971D] bg-[#FF971D] text-white hover:bg-[#1A1A1A] hover:border-[#1A1A1A] transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Interactive Goal Explorer */}
      <section id="goals" className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 md:px-12 py-14 sm:py-20 md:py-24 border-t border-[#FFE8D6]">
        <BlurReveal className="mb-8 sm:mb-12">
          <p className="font-mono text-sm sm:text-base font-bold tracking-widest text-[#FFE8D6] uppercase">02 // GOAL EXPLORER</p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-6xl uppercase mt-2">WHAT WOULD YOU LIKE TO WORK ON?</h2>
          <p className="text-white/90 mt-2 text-sm">Pick a topic to explore. You can always change your mind.</p>
        </BlurReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 flex flex-col gap-3" role="radiogroup" aria-label="Nutrition goals">
            {SERVICES.map((s) => {
              const selected = s.id === selectedGoal
              return (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setSelectedGoal(s.id)}
                  className={`p-5 text-left border transition-all cursor-pointer ${
                    selected
                      ? 'border-white bg-[#FFFFFF] text-[#1A1A1A] shadow-lg'
                      : 'border-white/40 bg-[#FFE8D6]/20 text-white hover:bg-[#FFE8D6]/35'
                  }`}
                >
                  <span className={`font-mono text-xs font-bold block ${selected ? 'text-[#FF971D]' : 'text-[#FFE8D6]'}`}>{s.tag}</span>
                  <span className="font-display text-2xl block mt-1">{s.title}</span>
                  <span className={`text-xs block mt-1 ${selected ? 'text-[#1A1A1A]/75' : 'text-white/85'}`}>{s.goalPrompt}</span>
                </button>
              )
            })}
          </div>

          <div
            aria-live="polite"
            className="lg:col-span-7 border-2 border-[#FFE8D6] bg-[#FFFFFF] text-[#1A1A1A] shadow-xl p-8 md:p-10 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <span className="font-mono text-xs sm:text-sm font-bold text-[#FF971D]">SELECTED FOCUS // {activeGoal.tag}</span>
              <h3 className="font-display text-3xl md:text-5xl text-[#1A1A1A]">{activeGoal.title}</h3>
              <p className="text-[#1A1A1A]/85 text-base md:text-lg leading-relaxed">{activeGoal.summary}</p>
              <p className="text-[#1A1A1A]/75 text-sm leading-relaxed">{activeGoal.details}</p>
            </div>
            <div className="pt-8">
              <button
                type="button"
                onClick={() => jumpToEnquiry(activeGoal.id)}
                className="inline-flex items-center gap-2 bg-[#FF971D] text-white font-mono text-xs font-bold tracking-widest uppercase px-6 py-3.5 hover:bg-[#1A1A1A] transition-colors cursor-pointer"
              >
                <WhatsAppIcon className="w-4 h-4" />
                ENQUIRE ABOUT {activeGoal.title}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Services + 3-Step Process */}
      <section id="services" className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 md:px-12 py-14 sm:py-20 md:py-24 border-t border-[#FFE8D6]">
        <BlurReveal className="mb-8 sm:mb-12">
          <p className="font-mono text-sm sm:text-base font-bold tracking-widest text-[#FFE8D6] uppercase">03 // SERVICES &amp; PROCESS</p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-6xl uppercase mt-2">FIND AN APPROACH THAT FEELS RIGHT FOR YOU.</h2>
        </BlurReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {SERVICES.map((s) => (
            <div
              key={s.id}
              className="border-2 border-[#FFE8D6] bg-[#FFFFFF] text-[#1A1A1A] p-7 flex flex-col justify-between shadow-md hover:shadow-xl transition-all"
            >
              <div className="space-y-3">
                <p className="font-mono text-xs font-bold text-[#FF971D]">{s.tag}</p>
                <h3 className="font-display text-3xl text-[#1A1A1A]">{s.title}</h3>
                <p className="text-sm text-[#1A1A1A]/80 leading-relaxed">{s.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => jumpToEnquiry(s.id)}
                className="mt-6 inline-flex items-center gap-2 font-mono text-xs font-bold text-[#FF971D] hover:underline cursor-pointer"
              >
                ENQUIRE ON WHATSAPP <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((st) => (
            <div key={st.num} className="border-t border-[#FFE8D6] pt-5">
              <span className="font-display text-3xl text-[#FFE8D6]">{st.num}</span>
              <h3 className="font-display text-xl mt-2">{st.title}</h3>
              <p className="text-sm text-white/85 mt-1.5 leading-relaxed">{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: Insights Journal */}
      <section id="insights" className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 md:px-12 py-14 sm:py-20 md:py-24 border-t border-[#FFE8D6]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-12">
          <BlurReveal>
            <p className="font-mono text-sm sm:text-base font-bold tracking-widest text-[#FFE8D6] uppercase">04 // INSIGHTS JOURNAL</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-6xl uppercase mt-2">A LITTLE FOOD FOR THOUGHT.</h2>
          </BlurReveal>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter insights">
            {(['ALL', 'EVERYDAY MEALS', 'HABITS', 'ROUTINES'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={insightFilter === cat}
                onClick={() => setInsightFilter(cat)}
                className={`font-mono text-xs px-4 py-2 border transition-colors cursor-pointer ${
                  insightFilter === cat
                    ? 'bg-[#FFFFFF] text-[#FF971D] border-white font-bold shadow-sm'
                    : 'border-white/50 text-white hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredInsights.map((article) => (
            <article
              key={article.id}
              className="border-2 border-[#FFE8D6] bg-[#FFFFFF] text-[#1A1A1A] p-7 flex flex-col justify-between shadow-md hover:shadow-xl transition-all"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-xs font-bold text-[#FF971D]">
                  <span>{article.category}</span>
                  <span className="text-[#1A1A1A]/60">{article.readTime}</span>
                </div>
                <h3 className="font-display text-2xl md:text-3xl mt-3 text-[#1A1A1A]">{article.title}</h3>
                <p className="text-sm text-[#1A1A1A]/80 mt-2 leading-relaxed">{article.excerpt}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(article)}
                className="mt-5 inline-flex items-center gap-2 font-mono text-xs font-bold text-[#FF971D] hover:underline cursor-pointer"
              >
                READ ARTICLE <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 6: Consultation Enquiry -> WhatsApp Redirect */}
      <section id="contact" className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 md:px-12 py-14 sm:py-20 md:py-24 border-t border-[#FFE8D6]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <BlurReveal>
              <p className="font-mono text-sm sm:text-base font-bold tracking-widest text-[#FFE8D6] uppercase">06 // CONSULTATION ENQUIRY</p>
              <h2 className="font-display text-3xl sm:text-4xl md:text-6xl uppercase leading-[0.95] mt-2">
                LET&apos;S START WITH A CONVERSATION.
              </h2>
            </BlurReveal>
            <p className="text-white/90 leading-relaxed">
              Tell us how to reach you and what you are interested in. Every enquiry opens directly on WhatsApp (+91
              79865 07960), or you can fill out the free online consultation form directly.
            </p>
            <div className="pt-2">
              <a
                href={SOCIAL_LINKS.googleForm}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs font-bold px-5 py-3 border border-white text-white hover:bg-white hover:text-[#FF971D] transition-colors"
              >
                BOOK FREE ONLINE CONSULTATION (FORM) <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FFFFFF] text-[#1A1A1A] border-2 border-[#FFE8D6] shadow-xl p-7 md:p-10">
            {submittedUrl ? (
              <div className="p-6 border border-[#FF971D]/40 bg-[#FFE8D6]/40 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#FF971D] shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="font-mono text-sm font-bold text-[#FF971D]">REDIRECTING TO WHATSAPP (+91 79865 07960)</p>
                  <p className="text-sm text-[#1A1A1A]/85">
                    Thanks for reaching out. Your enquiry has been prepared for WhatsApp. This is not a confirmed
                    appointment.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-1">
                    <a
                      href={submittedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#FF971D] underline"
                    >
                      <WhatsAppIcon className="w-4 h-4" /> OPEN WHATSAPP
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedUrl(null)
                        setName('')
                        setContact('')
                        setConsent(false)
                      }}
                      className="font-mono text-xs text-[#1A1A1A]/75 underline cursor-pointer"
                    >
                      SEND ANOTHER ENQUIRY
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {formError && (
                  <div role="alert" className="p-3 border border-red-400 bg-red-50 font-mono text-xs text-red-700">
                    {formError}
                  </div>
                )}

                <div>
                  <label htmlFor="contact-name" className="block font-mono text-xs font-semibold text-[#1A1A1A]/75 mb-2">
                    YOUR NAME
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full bg-transparent border-b border-[#1A1A1A]/25 py-2.5 text-[#1A1A1A] placeholder:text-[#1A1A1A]/40 focus:outline-none focus:border-[#FF971D] transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-method" className="block font-mono text-xs font-semibold text-[#1A1A1A]/75 mb-2">
                    EMAIL ADDRESS OR PHONE NUMBER
                  </label>
                  <input
                    id="contact-method"
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="you@example.com or +91 98765 43210"
                    className="w-full bg-transparent border-b border-[#1A1A1A]/25 py-2.5 text-[#1A1A1A] placeholder:text-[#1A1A1A]/40 focus:outline-none focus:border-[#FF971D] transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-interest" className="block font-mono text-xs font-semibold text-[#1A1A1A]/75 mb-2">
                    WHAT ARE YOU INTERESTED IN?
                  </label>
                  <select
                    id="contact-interest"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className="w-full bg-transparent border-b border-[#1A1A1A]/25 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#FF971D] transition-colors"
                  >
                    <option value="everyday-nutrition" className="bg-white text-[#1A1A1A]">
                      Everyday nutrition
                    </option>
                    <option value="weight-management" className="bg-white text-[#1A1A1A]">
                      Weight management
                    </option>
                    <option value="fitness-nutrition" className="bg-white text-[#1A1A1A]">
                      Fitness nutrition
                    </option>
                    <option value="not-sure" className="bg-white text-[#1A1A1A]">
                      Not sure yet
                    </option>
                  </select>
                </div>

                <label className="flex items-start gap-3 text-xs text-[#1A1A1A]/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 accent-[#FF971D] w-4 h-4"
                  />
                  <span>I agree to be contacted about this enquiry.</span>
                </label>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#FF971D] text-white font-mono font-bold text-sm tracking-widest uppercase py-3.5 hover:bg-[#1A1A1A] transition-colors cursor-pointer"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  SEND ENQUIRY ON WHATSAPP
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* SECOND LAST SECTION: Compact Location Map */}
      <section id="location" className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 md:px-12 py-16 border-t border-[#FFE8D6]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <BlurReveal>
            <p className="font-mono text-sm sm:text-base font-bold tracking-widest text-[#FFE8D6] uppercase">LOCATION</p>
            <h2 className="font-display text-3xl md:text-5xl uppercase mt-2">FIND US ON THE MAP.</h2>
            <p className="text-white/90 mt-1 text-sm">Team Dietitian Ranbir Virk · Chandigarh, India</p>
          </BlurReveal>

          <a
            href={SOCIAL_LINKS.maps}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 font-mono text-xs font-bold px-5 py-3 bg-[#FFFFFF] text-[#FF971D] hover:bg-[#FFE8D6] transition-colors self-start md:self-auto shadow-sm"
          >
            <MapPin className="w-4 h-4" />
            OPEN IN GOOGLE MAPS
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="border border-[#FFE8D6] bg-black/50 overflow-hidden">
          <iframe
            title="Team Dietitian Ranbir Virk Location Map"
            src={SOCIAL_LINKS.mapsEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-[220px] md:h-[270px] border-0 grayscale contrast-125 invert-[0.9] hue-rotate-180"
          />
        </div>
      </section>

      {/* LAST SECTION: FAQ */}
      <section id="faq" className="relative z-20 max-w-4xl mx-auto px-4 sm:px-6 md:px-12 py-20 border-t border-[#FFE8D6]">
        <BlurReveal>
          <p className="font-mono text-sm sm:text-base font-bold tracking-widest text-[#FFE8D6] uppercase">FAQ</p>
          <h2 className="font-display text-4xl md:text-5xl uppercase mt-2 mb-10">FREQUENTLY ASKED QUESTIONS</h2>
        </BlurReveal>

        <div className="divide-y divide-white/10 border-y border-[#FFE8D6]">
          {FAQS.map((item, idx) => {
            const expanded = openFaq === idx
            return (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  className="w-full flex items-center justify-between text-left font-medium text-base md:text-lg py-2 cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${expanded ? 'rotate-180 text-[#FFE8D6]' : ''}`} />
                </button>
                {expanded && <p className="text-sm text-white/85 pt-2 pb-2 leading-relaxed">{item.a}</p>}
              </div>
            )
          })}
        </div>
      </section>

      {/* Redesigned Footer */}
      <footer className="relative z-20 border-t border-[#FFE8D6] bg-[#FF971D] py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <a href="#top" className="-ml-1 sm:ml-0 self-start">
            <BrandLogo size="footer" />
          </a>

          <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-white">
            <a
              href={SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="p-2.5 border border-[#FFE8D6] text-white hover:bg-white hover:text-[#FF971D] transition-colors"
            >
              <FacebookIcon className="w-5 h-5" />
            </a>
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="p-2.5 border border-[#FFE8D6] text-white hover:bg-white hover:text-[#FF971D] transition-colors"
            >
              <InstagramIcon className="w-5 h-5" />
            </a>
            <a
              href={SOCIAL_LINKS.threads}
              target="_blank"
              rel="noreferrer"
              aria-label="Threads"
              className="p-2.5 border border-[#FFE8D6] text-white hover:bg-white hover:text-[#FF971D] transition-colors"
            >
              <ThreadsIcon className="w-5 h-5" />
            </a>
            <a
              href={WHATSAPP_DIRECT}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="p-2.5 border border-[#FFE8D6] text-white hover:bg-white hover:text-[#FF971D] transition-colors"
            >
              <WhatsAppIcon className="w-5 h-5" />
            </a>
            <a
              href={SOCIAL_LINKS.maps}
              target="_blank"
              rel="noreferrer"
              aria-label="Location on Google Maps"
              className="inline-flex items-center gap-1.5 p-2.5 px-3 border border-[#FFE8D6] text-white hover:bg-white hover:text-[#FF971D] transition-colors"
            >
              <MapPin className="w-5 h-5" />
              <span>CHANDIGARH, INDIA</span>
            </a>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 md:px-12 mt-10 pt-6 border-t border-[#FFE8D6] flex flex-col items-center text-center gap-4">
          <nav aria-label="Footer quick navigation" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-xs font-bold uppercase tracking-wider text-white">
            <button type="button" onClick={() => setAboutOpen(true)} className="hover:text-[#FFE8D6] cursor-pointer">
              About
            </button>
            <a href="#transformations" className="hover:text-[#FFE8D6]">
              Transformations
            </a>
            <a href="#services" className="hover:text-[#FFE8D6]">
              Services
            </a>
            <a href="#faq" className="hover:text-[#FFE8D6]">
              FAQ
            </a>
            <button type="button" onClick={() => setAppointmentOpen(true)} className="hover:text-[#FFE8D6] cursor-pointer">
              Book Appointment
            </button>
            <a
              href="/review"
              onClick={(e) => {
                e.preventDefault()
                navigate('/review')
              }}
              className="text-[#FFE8D6] hover:underline"
            >
              Leave a Review
            </a>
          </nav>

          <div className="flex flex-wrap items-center justify-center gap-5 font-mono text-[11px] text-white/80">
            <button type="button" onClick={() => setLegalDoc('privacy')} className="hover:text-white cursor-pointer">
              Privacy Policy
            </button>
            <button type="button" onClick={() => setLegalDoc('cookies')} className="hover:text-white cursor-pointer">
              Cookies Policy
            </button>
            <button type="button" onClick={() => setLegalDoc('terms')} className="hover:text-white cursor-pointer">
              Terms &amp; Conditions
            </button>
          </div>
          <p className="font-mono text-xs text-white/75">
            © 2026 Dietitian | Ranbir Virk. All Rights Reserved.
          </p>
          <a
            href="https://wa.me/917766833773?text=Hello%20ACCustomLabs%2C%20I%20would%20like%20to%20enquire%20about%20web%20design%20%26%20development."
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 font-mono text-xs leading-none text-white/85 hover:text-[#FFE8D6] transition-colors"
          >
            <span>Designed and Developed by</span>
            <img
              src="/images/ac-custom-labs-logo-transparent.png"
              alt="ACCustomLabs"
              className="h-4 w-auto object-contain shrink-0"
            />
          </a>
        </div>
      </footer>

      <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
      <AboutModal isOpen={aboutOpen} onClose={() => setAboutOpen(false)} />
      <AppointmentModal isOpen={appointmentOpen} onClose={() => setAppointmentOpen(false)} />
      <CookieBanner onOpenPolicy={() => setLegalDoc('cookies')} />
      <ScrollToTop />

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveArticle(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-article-title"
            className="bg-[#FFFFFF] text-[#1A1A1A] border-2 border-[#FF971D] max-w-xl w-full p-7 md:p-9 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between font-mono text-xs font-bold text-[#FF971D]">
              <span>
                {activeArticle.category} · {activeArticle.readTime}
              </span>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="p-1 text-[#1A1A1A]/70 hover:text-[#FF971D] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <h3 id="modal-article-title" className="font-display text-3xl text-[#1A1A1A]">
              {activeArticle.title}
            </h3>
            <p className="text-[#1A1A1A]/85 leading-relaxed text-sm md:text-base">{activeArticle.body}</p>
          </div>
        </div>
      )}

      <InfoDrawer
        key={drawerSection}
        isOpen={drawerOpen}
        initialSection={drawerSection}
        onClose={() => setDrawerOpen(false)}
        onOpenAbout={() => setAboutOpen(true)}
        onOpenAppointment={() => setAppointmentOpen(true)}
        onNavigate={navigate}
      />
    </div>
  )
}

export default App
