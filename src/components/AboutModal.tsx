import { ExternalLink, MapPin, Phone, X } from 'lucide-react'
import { WHATSAPP_DIRECT } from '../utils/whatsapp'

interface AboutModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-modal-title"
        className="bg-[#FFFFFF] border border-[#FF971D]/40 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#FFE8D6] pb-4 mb-6">
          <div>
            <p className="font-mono text-xs text-[#FF971D] uppercase tracking-widest">TEAM DIETITIAN RANBIR VIRK</p>
            <h2 id="about-modal-title" className="font-display text-3xl sm:text-4xl uppercase mt-1 text-[#1A1A1A]">
              ABOUT RANBIR VIRK
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close about dialog"
            className="p-1.5 text-[#1A1A1A]/70 hover:text-[#FF971D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
          <div className="sm:col-span-5">
            <div className="aspect-[3/4] border border-[#FFE8D6] bg-[#F9F6F7] overflow-hidden">
              <img
                src="/images/narrator.webp"
                alt="Ranbir Virk — Team Dietitian Ranbir Virk"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          <div className="sm:col-span-7 space-y-4">
            <p className="text-sm sm:text-base text-[#1A1A1A]/85 leading-relaxed">
              Hi, I&apos;m <strong className="text-[#FF971D]">Ranbir Virk</strong> — founder of Team Dietitian Ranbir
              Virk in Chandigarh. After helping <strong>1000+ clients</strong>, my focus is simple: sustainable,
              psychology-based fat loss built around everyday Indian ghar ka khana—with zero crash diets or unrealistic
              rules.
            </p>
            <p className="text-xs sm:text-sm text-[#1A1A1A]/70 leading-relaxed">
              Healthy habits should fit your work schedule, family meals, and favourite foods so your results actually
              last.
            </p>

            <div className="flex items-center gap-2 font-mono text-xs text-[#1A1A1A]/75 pt-1">
              <MapPin className="w-4 h-4 text-[#FF971D]" />
              <span>CHANDIGARH, INDIA</span>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <a
                href={WHATSAPP_DIRECT}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#FF971D] text-black font-mono text-xs font-semibold uppercase tracking-wider hover:bg-[#FFE8D6] transition-colors"
              >
                WHATSAPP CONSULTATION <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="tel:+917986507960"
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#FF971D]/40 text-[#1A1A1A] font-mono text-xs hover:border-[#FF971D] hover:text-[#FF971D] transition-colors"
              >
                <Phone className="w-3.5 h-3.5" /> +91 79865 07960
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
