import { X } from 'lucide-react'

export type LegalDocType = 'privacy' | 'cookies' | 'terms'

interface LegalModalProps {
  doc: LegalDocType | null
  onClose: () => void
}

const LEGAL_CONTENT: Record<LegalDocType, { title: string; updated: string; sections: { heading: string; body: string }[] }> = {
  privacy: {
    title: 'PRIVACY POLICY',
    updated: 'Effective November 2026',
    sections: [
      {
        heading: '1. Information You Share',
        body: 'When you submit a consultation enquiry on this website, we collect only your name, contact detail (email or phone number), and broad nutrition interest so we can respond via WhatsApp (+91 77668 33773) or the consultation form.',
      },
      {
        heading: '2. No Sensitive Medical Intake',
        body: 'This public website does not request or store medical diagnoses, prescriptions, or lab reports. Please do not submit sensitive health records through the public enquiry form.',
      },
      {
        heading: '3. Third-Party Platforms',
        body: 'Clicking WhatsApp, Google Forms, Instagram, Facebook, or Threads redirects you to those external services, which operate under their own privacy policies.',
      },
    ],
  },
  cookies: {
    title: 'COOKIES POLICY',
    updated: 'Effective November 2026',
    sections: [
      {
        heading: '1. Essential Cookies',
        body: 'We store a single functional cookie (rv_cookie_consent) to remember your cookie preference so the consent banner does not reappear on every page reload.',
      },
      {
        heading: '2. Managing Your Preference',
        body: 'You can choose "Essential Only" or "Accept All" in the cookie banner, or clear your browser cookies at any time to reset your choice.',
      },
    ],
  },
  terms: {
    title: 'TERMS & CONDITIONS',
    updated: 'Effective November 2026',
    sections: [
      {
        heading: '1. General Information Only',
        body: 'All content, videos, and articles on this website by Dietitian Ranbir Virk (Team Dieticial) are for general educational purposes only and do not constitute medical diagnosis or treatment.',
      },
      {
        heading: '2. Consultation Enquiries',
        body: 'Submitting an enquiry or WhatsApp message requests a conversation and does not establish a confirmed appointment or client relationship until mutually agreed.',
      },
      {
        heading: '3. Intellectual Property',
        body: 'All brand logos, original copy, and media displayed on this site belong to Dietitian Ranbir Virk / Team Dieticial.',
      },
    ],
  },
}

export function LegalModal({ doc, onClose }: LegalModalProps) {
  if (!doc) return null
  const data = LEGAL_CONTENT[doc]

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
        className="bg-[#333333] border border-white/15 max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 md:p-9 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-xs text-[#CCFF00]">{data.updated}</p>
            <h2 id="legal-modal-title" className="font-display text-3xl md:text-4xl mt-1">
              {data.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal dialog"
            className="p-1.5 text-white/70 hover:text-[#CCFF00] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {data.sections.map((s) => (
            <div key={s.heading} className="space-y-1.5">
              <h3 className="font-mono text-xs text-[#CCFF00] uppercase tracking-wider">{s.heading}</h3>
              <p className="text-sm text-white/85 leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
