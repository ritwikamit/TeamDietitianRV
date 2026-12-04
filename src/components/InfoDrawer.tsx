import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, CheckCircle2, ChevronDown, MapPin, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './SocialIcons'
import { buildWhatsAppUrl, WHATSAPP_DIRECT } from '../utils/whatsapp'

export type DrawerSection = 'MENU' | 'SERVICES' | 'GOAL EXPLORER' | 'INSIGHTS' | 'ABOUT' | 'FAQ' | "LET'S WORK"

interface InfoDrawerProps {
  isOpen: boolean
  initialSection?: DrawerSection
  onClose: () => void
  onOpenAbout?: () => void
  onOpenAppointment?: () => void
  onNavigate?: (to: string) => void
}

const NAV_LINKS = [
  { label: 'ABOUT', href: '#about', external: false, isAbout: true },
  { label: 'TRANSFORMATIONS', href: '#transformations', external: false, isAbout: false },
  { label: 'SERVICES', href: '#services', external: false, isAbout: false },
  { label: 'FAQ', href: '#faq', external: false, isAbout: false },
  { label: 'REVIEWS', href: '/review', external: false, isAbout: false },
]

const SERVICES = [
  {
    id: 'everyday-nutrition',
    title: 'EVERYDAY NUTRITION',
    tag: '01 // EVERYDAY ROUTINES',
    desc: 'A practical starting point for people looking to make more balanced food choices and build routines around everyday life.',
  },
  {
    id: 'weight-management',
    title: 'WEIGHT MANAGEMENT',
    tag: '02 // BALANCED APPROACH',
    desc: 'Explore food habits and realistic goals in a supportive setting. No promises of a particular weight or timeline.',
  },
  {
    id: 'fitness-nutrition',
    title: 'FITNESS NUTRITION',
    tag: '03 // ACTIVE LIFESTYLE',
    desc: 'Explore how food choices, meal routines and activity can work together to support an active lifestyle.',
  },
]

const INSIGHTS = [
  {
    tag: '01 // EVERYDAY MEALS',
    title: 'BUILDING A BALANCED INDIAN MEAL',
    desc: 'Pairing familiar home foods like dal, roti or rice, sabzi, paneer, curd, and fresh salad into everyday meals.',
  },
  {
    tag: '02 // ROUTINES',
    title: 'PLANNING MEALS FOR BUSY DAYS',
    desc: 'Simple prep habits that keep workday breakfasts and lunches manageable when schedules get hectic.',
  },
  {
    tag: '03 // HABITS',
    title: 'CREATING HABITS THAT FIT YOUR ROUTINE',
    desc: 'You do not have to change everything overnight. Start with one choice that feels achievable today.',
  },
]

const FAQS = [
  {
    q: 'How do I get started?',
    a: 'Send an enquiry through the WhatsApp form. The team can explain the available options and next steps.',
  },
  {
    q: 'Do I need to choose a service first?',
    a: 'No. You can select "Not sure yet" when you enquire.',
  },
  {
    q: 'Are online consultations available?',
    a: 'Please message us on WhatsApp to confirm the current consultation options.',
  },
  {
    q: 'Is this website a substitute for medical advice?',
    a: 'No. Website information is general education and is not a diagnosis or a replacement for care from your healthcare professional.',
  },
]

const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/fit.ranbir/',
  facebook: 'https://www.facebook.com/profile.php?id=61571903441272&ref=PROFILE_EDIT_xav_ig_profile_page_web#',
  threads: 'https://www.threads.com/@fit.ranbir',
  googleForm:
    'https://docs.google.com/forms/d/e/1FAIpQLSc2GvfCpdKxSiTy4tEkMQud0JZTHTP3y2VqpyTo7hMblvCXtg/viewform',
}

export function InfoDrawer({ isOpen, initialSection = 'MENU', onClose, onOpenAbout, onOpenAppointment, onNavigate }: InfoDrawerProps) {
  const [section, setSection] = useState<DrawerSection>(initialSection)
  const [selectedGoal, setSelectedGoal] = useState(SERVICES[0].id)
  const [interest, setInterest] = useState('everyday-nutrition')
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [consent, setConsent] = useState(false)

  const activeGoal = SERVICES.find((s) => s.id === selectedGoal) ?? SERVICES[0]

  const jumpToEnquiry = (serviceId: string) => {
    setInterest(serviceId)
    setSubmittedUrl(null)
    setError(null)
    setSection("LET'S WORK")
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!name.trim()) return setError('Enter your name.')
    const c = contact.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c) && !/^[+\d\s()-]{7,}$/.test(c)) {
      return setError('Enter a valid email address or phone number.')
    }
    if (!consent) return setError('Please confirm that we may contact you.')
    setError(null)
    const waUrl = buildWhatsAppUrl(name.trim(), c, interest)
    setSubmittedUrl(waUrl)
    window.open(waUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            className="fixed top-0 right-0 z-50 h-full w-full sm:max-w-xl md:max-w-2xl bg-[#F9F6F7] border-l border-white/5 text-[#1A1A1A] overflow-y-auto flex flex-col"
            aria-label="Team Dietitian Ranbir Virk navigation and consultation drawer"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-5 bg-[#F9F6F7]/90 backdrop-blur-md border-b border-[#FFE8D6]">
              <button
                type="button"
                onClick={() => {
                  setSubmittedUrl(null)
                  setError(null)
                  setSection('MENU')
                }}
                className="inline-flex items-center gap-2 font-mono text-xs tracking-widest uppercase text-[#1A1A1A]/70 hover:text-[#FF971D] transition-colors cursor-pointer"
              >
                {section !== 'MENU' ? (
                  <>
                    <ArrowLeft className="w-4 h-4" />
                    MENU
                  </>
                ) : (
                  'RANBIR VIRK // NAVIGATION'
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="p-2 text-[#1A1A1A]/70 hover:text-[#FF971D] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 md:p-10 flex-1">
              {section === 'MENU' && (
                <>
                  <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-white/10">
                    {NAV_LINKS.map((item, idx) => (
                      <a
                        key={item.href}
                        href={item.href}
                        target={item.external ? '_blank' : undefined}
                        rel={item.external ? 'noreferrer' : undefined}
                        onClick={(e) => {
                          if (item.isAbout && onOpenAbout) {
                            e.preventDefault()
                            onClose()
                            onOpenAbout()
                            return
                          }
                          if (item.href.startsWith('/') && onNavigate) {
                            e.preventDefault()
                            onClose()
                            onNavigate(item.href)
                            return
                          }
                          onClose()
                        }}
                        className="group flex items-center justify-between py-4 text-left"
                      >
                        <span className="font-display text-3xl sm:text-4xl tracking-wide text-[#1A1A1A] group-hover:text-[#FF971D] transition-colors">
                          {item.label}
                        </span>
                        <span className="font-mono text-xs text-[#1A1A1A]/50 group-hover:text-[#FF971D] flex items-center gap-2">
                          0{idx + 1}
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </a>
                    ))}
                  </nav>
                  {onOpenAppointment && (
                    <div className="pt-6 border-t border-[#FFE8D6] mt-6">
                      <button
                        type="button"
                        onClick={() => {
                          onClose()
                          onOpenAppointment()
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 font-mono text-xs font-semibold tracking-widest uppercase px-4 py-3.5 bg-[#FF971D] text-black hover:bg-[#FFE8D6] transition-colors cursor-pointer"
                      >
                        <WhatsAppIcon className="w-4 h-4" />
                        BOOK APPOINTMENT
                      </button>
                    </div>
                  )}
                </>
              )}

              {section === 'SERVICES' && (
                <div className="space-y-6">
                  <h2 className="font-display text-4xl text-[#FF971D]">NUTRITION SERVICES</h2>
                  {SERVICES.map((s) => (
                    <div key={s.id} className="border-b border-[#FFE8D6] pb-5">
                      <p className="font-mono text-xs text-[#1A1A1A]/50">{s.tag}</p>
                      <h3 className="font-display text-2xl mt-1">{s.title}</h3>
                      <p className="text-sm text-[#1A1A1A]/80 mt-2 leading-relaxed">{s.desc}</p>
                      <button
                        type="button"
                        onClick={() => jumpToEnquiry(s.id)}
                        className="mt-3 font-mono text-xs text-[#FF971D] hover:underline cursor-pointer"
                      >
                        ENQUIRE ON WHATSAPP →
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {section === 'GOAL EXPLORER' && (
                <div className="space-y-6">
                  <h2 className="font-display text-4xl text-[#FF971D]">WHAT WOULD YOU LIKE TO WORK ON?</h2>
                  <div className="flex flex-col gap-3" role="radiogroup" aria-label="Select nutrition goal">
                    {SERVICES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        role="radio"
                        aria-checked={selectedGoal === s.id}
                        onClick={() => setSelectedGoal(s.id)}
                        className={`p-4 text-left border transition-colors cursor-pointer ${
                          selectedGoal === s.id
                            ? 'border-[#FF971D] bg-[#FFE8D6]/50 text-[#FF971D]'
                            : 'border-[#FFE8D6] text-[#1A1A1A]/80 hover:border-white/40'
                        }`}
                      >
                        <span className="font-display text-xl block">{s.title}</span>
                        <span className="font-mono text-xs text-[#1A1A1A]/60">{s.tag}</span>
                      </button>
                    ))}
                  </div>
                  <div className="p-5 bg-[#FFE8D6]/40 border border-[#FFE8D6] space-y-4">
                    <h3 className="font-display text-2xl">{activeGoal.title}</h3>
                    <p className="text-sm text-[#1A1A1A]/80 leading-relaxed">{activeGoal.desc}</p>
                    <button
                      type="button"
                      onClick={() => jumpToEnquiry(activeGoal.id)}
                      className="bg-[#FF971D] text-black font-mono text-xs font-semibold tracking-widest uppercase px-5 py-3 hover:bg-[#FFE8D6] transition-colors cursor-pointer"
                    >
                      ENQUIRE ON WHATSAPP
                    </button>
                  </div>
                </div>
              )}

              {section === 'INSIGHTS' && (
                <div className="space-y-6">
                  <h2 className="font-display text-4xl text-[#FF971D]">INSIGHTS JOURNAL</h2>
                  {INSIGHTS.map((item) => (
                    <article key={item.title} className="border-b border-[#FFE8D6] pb-5">
                      <p className="font-mono text-xs text-[#1A1A1A]/50">{item.tag}</p>
                      <h3 className="font-display text-2xl mt-1">{item.title}</h3>
                      <p className="text-sm text-[#1A1A1A]/80 mt-2 leading-relaxed">{item.desc}</p>
                    </article>
                  ))}
                </div>
              )}

              {section === 'ABOUT' && (
                <div className="space-y-5">
                  <h2 className="font-display text-4xl text-[#FF971D]">RANBIR VIRK</h2>
                  <p className="text-[#1A1A1A]/85 leading-relaxed">
                    Welcome to <strong>Team Dietitian Ranbir Virk</strong>. Nutrition is personal—what works for one
                    person may not fit another&apos;s routine, preferences, or circumstances. Keep it practical, make
                    space for the foods you enjoy, and focus on habits that fit your everyday life.
                  </p>
                  <div className="pt-3 flex flex-wrap gap-3">
                    <a
                      href={SOCIAL_LINKS.instagram}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 font-mono text-xs px-4 py-2 border border-[#FF971D]/40 hover:border-[#FF971D] hover:text-[#FF971D]"
                    >
                      <InstagramIcon className="w-4 h-4" /> INSTAGRAM
                    </a>
                    <a
                      href={SOCIAL_LINKS.facebook}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 font-mono text-xs px-4 py-2 border border-[#FF971D]/40 hover:border-[#FF971D] hover:text-[#FF971D]"
                    >
                      <FacebookIcon className="w-4 h-4" /> FACEBOOK
                    </a>
                    <a
                      href={WHATSAPP_DIRECT}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 font-mono text-xs px-4 py-2 border border-[#FF971D]/40 hover:border-[#FF971D] hover:text-[#FF971D]"
                    >
                      <WhatsAppIcon className="w-4 h-4" /> WHATSAPP
                    </a>
                    <a
                      href={SOCIAL_LINKS.googleForm}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 font-mono text-xs px-4 py-2 border border-[#FF971D]/40 hover:border-[#FF971D] hover:text-[#FF971D]"
                    >
                      <MapPin className="w-4 h-4" /> FREE CONSULTATION FORM
                    </a>
                  </div>
                </div>
              )}

              {section === 'FAQ' && (
                <div className="space-y-4">
                  <h2 className="font-display text-4xl text-[#FF971D] mb-4">COMMON QUESTIONS</h2>
                  {FAQS.map((item, idx) => {
                    const expanded = openFaq === idx
                    return (
                      <div key={item.q} className="border-b border-[#FFE8D6] pb-3">
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() => setOpenFaq(expanded ? null : idx)}
                          className="w-full flex items-center justify-between py-2 text-left font-medium cursor-pointer"
                        >
                          <span>{item.q}</span>
                          <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180 text-[#FF971D]' : ''}`} />
                        </button>
                        {expanded && <p className="text-sm text-[#1A1A1A]/75 pt-1 pb-2 leading-relaxed">{item.a}</p>}
                      </div>
                    )
                  })}
                </div>
              )}

              {section === "LET'S WORK" && (
                <div>
                  <h2 className="font-display text-4xl text-[#FF971D] mb-2">WHATSAPP CONSULTATION ENQUIRY</h2>
                  <p className="text-sm text-[#1A1A1A]/70 mb-6">
                    Tell us how to reach you and what you are interested in. Submitting redirects to WhatsApp (+91 79865
                    07960).
                  </p>

                  {submittedUrl ? (
                    <div className="p-6 border border-[#FF971D]/40 bg-[#FFE8D6]/40 flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#FF971D] shrink-0 mt-0.5" />
                      <div className="space-y-2">
                        <p className="font-mono text-sm text-[#FF971D]">OPENING WHATSAPP (+91 79865 07960)</p>
                        <p className="text-sm text-[#1A1A1A]/80">
                          Thanks for reaching out. Your enquiry has been prepared for WhatsApp. This is not a confirmed
                          appointment.
                        </p>
                        <a
                          href={submittedUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 font-mono text-xs text-[#FF971D] underline"
                        >
                          <WhatsAppIcon className="w-4 h-4" /> OPEN WHATSAPP MANUALLY
                        </a>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-5">
                      {error && (
                        <div role="alert" className="p-3 border border-red-400/50 bg-red-950/40 font-mono text-xs text-red-200">
                          {error}
                        </div>
                      )}

                      <div>
                        <label htmlFor="client-name" className="block font-mono text-xs text-[#1A1A1A]/60 mb-2">
                          YOUR NAME
                        </label>
                        <input
                          id="client-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Enter your name"
                          className="w-full bg-transparent border-b border-white/40 py-2.5 text-[#1A1A1A] placeholder:text-[#1A1A1A]/30 focus:outline-none focus:border-[#FF971D] transition-colors"
                        />
                      </div>

                      <div>
                        <label htmlFor="client-contact" className="block font-mono text-xs text-[#1A1A1A]/60 mb-2">
                          EMAIL ADDRESS OR PHONE NUMBER
                        </label>
                        <input
                          id="client-contact"
                          type="text"
                          value={contact}
                          onChange={(e) => setContact(e.target.value)}
                          placeholder="you@example.com or +91 98765 43210"
                          className="w-full bg-transparent border-b border-white/40 py-2.5 text-[#1A1A1A] placeholder:text-[#1A1A1A]/30 focus:outline-none focus:border-[#FF971D] transition-colors"
                        />
                      </div>

                      <div>
                        <label htmlFor="project-scope" className="block font-mono text-xs text-[#1A1A1A]/60 mb-2">
                          WHAT ARE YOU INTERESTED IN?
                        </label>
                        <select
                          id="project-scope"
                          value={interest}
                          onChange={(e) => setInterest(e.target.value)}
                          className="w-full bg-transparent border-b border-white/40 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#FF971D] transition-colors"
                        >
                          <option value="everyday-nutrition" className="bg-[#F9F6F7] text-[#1A1A1A]">
                            Everyday nutrition
                          </option>
                          <option value="weight-management" className="bg-[#F9F6F7] text-[#1A1A1A]">
                            Weight management
                          </option>
                          <option value="fitness-nutrition" className="bg-[#F9F6F7] text-[#1A1A1A]">
                            Fitness nutrition
                          </option>
                          <option value="not-sure" className="bg-[#F9F6F7] text-[#1A1A1A]">
                            Not sure yet
                          </option>
                        </select>
                      </div>

                      <label className="flex items-start gap-3 text-xs text-[#1A1A1A]/75 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={consent}
                          onChange={(e) => setConsent(e.target.checked)}
                          className="mt-0.5 accent-[#FF971D] w-4 h-4"
                        />
                        <span>I agree to be contacted on WhatsApp about this enquiry.</span>
                      </label>

                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 bg-[#FF971D] text-black font-mono font-semibold text-sm tracking-widest uppercase py-3.5 hover:bg-[#FFE8D6] transition-colors cursor-pointer"
                      >
                        <WhatsAppIcon className="w-4 h-4" />
                        CONTINUE TO WHATSAPP
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
