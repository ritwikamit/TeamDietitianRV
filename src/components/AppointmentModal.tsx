import { CheckCircle2, ChevronRight, ExternalLink, Sparkles, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { WhatsAppIcon } from './SocialIcons'
import { WHATSAPP_NUMBER } from '../utils/whatsapp'

interface AppointmentModalProps {
  isOpen: boolean
  onClose: () => void
}

const CONSULTATION_TYPES = [
  'Weight Management & Fat Loss',
  'Everyday Healthy Nutrition & Habits',
  'Fitness & Muscle Building Diet',
  'Therapeutic Diet (Thyroid / PCOD / Diabetes)',
  'General Nutrition Consultation',
]

const TIME_SLOTS = [
  'Morning (10:00 AM – 1:00 PM)',
  'Afternoon (1:00 PM – 4:00 PM)',
  'Evening (4:00 PM – 8:00 PM)',
  'Flexible / Any Available Slot',
]

export function AppointmentModal({ isOpen, onClose }: AppointmentModalProps) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [service, setService] = useState(CONSULTATION_TYPES[0])
  const [slot, setSlot] = useState(TIME_SLOTS[0])
  const [preferredDate, setPreferredDate] = useState('')
  const [notes, setNotes] = useState('')
  const [isBooked, setIsBooked] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastWhatsAppUrl, setLastWhatsAppUrl] = useState('')

  if (!isOpen) return null

  const handleResetAndClose = () => {
    setName('')
    setPhone('')
    setService(CONSULTATION_TYPES[0])
    setSlot(TIME_SLOTS[0])
    setPreferredDate('')
    setNotes('')
    setIsBooked(false)
    setError(null)
    setLastWhatsAppUrl('')
    onClose()
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    const trimmedName = name.trim()
    const trimmedPhone = phone.trim()

    if (trimmedName.length < 2) {
      setError('Please enter your full name.')
      return
    }

    const cleanDigits = trimmedPhone.replace(/\D/g, '')
    if (cleanDigits.length < 10) {
      setError('Please enter a valid 10-digit mobile or WhatsApp number.')
      return
    }

    setError(null)

    const dateStr = preferredDate ? ` (${preferredDate})` : ''
    const notesStr = notes.trim() ? `\n*Health Goal / Notes:* ${notes.trim()}` : ''

    const message = `Hello Team Dietitian Ranbir Virk,\n\nI want to book a consultation appointment.\n\n*Name:* ${trimmedName}\n*Phone:* ${trimmedPhone}\n*Consultation:* ${service}\n*Preferred Slot:* ${slot}${dateStr}${notesStr}\n\nPlease confirm my appointment slot. Thank you!`

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    setLastWhatsAppUrl(waUrl)

    // Open WhatsApp in new tab/app
    window.open(waUrl, '_blank', 'noopener,noreferrer')

    // Display confirmation dialog state
    setIsBooked(true)
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={handleResetAndClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="appointment-modal-title"
        className="bg-[#FFFFFF] border border-[#FF971D]/40 max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 sm:p-7 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#FFE8D6] pb-4 mb-5">
          <div>
            <p className="font-mono text-[11px] text-[#FF971D] uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              DIRECT CONSULTATION BOOKING
            </p>
            <h2 id="appointment-modal-title" className="font-display text-2xl sm:text-3xl uppercase mt-1 text-[#1A1A1A]">
              {isBooked ? 'APPOINTMENT BOOKED!' : 'BOOK APPOINTMENT'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close dialog"
            className="p-1.5 text-[#1A1A1A]/70 hover:text-[#FF971D] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* State 1: Confirmation Screen */}
        {isBooked ? (
          <div className="space-y-5 py-2">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#FF971D]/15 border-2 border-[#FF971D] flex items-center justify-center text-[#FF971D] animate-pulse">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <p className="font-mono text-xs tracking-widest text-[#FF971D] uppercase">
                DETAILS FORWARDED TO WHATSAPP
              </p>
              <h3 className="font-display text-2xl sm:text-3xl text-[#1A1A1A]">
                WE LOOK FORWARD TO CONSULTING WITH YOU
              </h3>
              <p className="text-[#1A1A1A]/80 text-xs sm:text-sm leading-relaxed max-w-md">
                Your consultation request has been prepared and sent to{' '}
                <strong className="text-[#FF971D]">Team Dietitian Ranbir Virk</strong> (+91 79865 07960). Once you hit send on WhatsApp, our team will confirm your scheduled slot.
              </p>
            </div>

            {/* Booking Summary Box */}
            <div className="bg-[#F9F6F7] border border-[#FFE8D6] p-4 space-y-2 text-xs sm:text-sm font-mono">
              <div className="flex justify-between border-b border-[#FFE8D6] pb-2">
                <span className="text-[#1A1A1A]/50">NAME:</span>
                <span className="text-[#1A1A1A] font-sans font-medium">{name}</span>
              </div>
              <div className="flex justify-between border-b border-[#FFE8D6] pb-2">
                <span className="text-[#1A1A1A]/50">CONTACT:</span>
                <span className="text-[#1A1A1A] font-sans">{phone}</span>
              </div>
              <div className="flex justify-between border-b border-[#FFE8D6] pb-2">
                <span className="text-[#1A1A1A]/50">CONSULTATION:</span>
                <span className="text-[#FF971D] font-sans font-medium">{service}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#1A1A1A]/50">PREFERRED SLOT:</span>
                <span className="text-[#1A1A1A] font-sans">
                  {slot} {preferredDate ? `(${preferredDate})` : ''}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              {lastWhatsAppUrl && (
                <a
                  href={lastWhatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 font-mono text-xs font-semibold tracking-widest uppercase px-4 py-3 bg-[#FF971D] text-black hover:bg-[#FFE8D6] transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  RE-OPEN WHATSAPP CHAT
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full font-mono text-xs tracking-widest uppercase px-4 py-2.5 border border-[#FFE8D6] text-[#1A1A1A]/80 hover:border-white/50 hover:text-[#1A1A1A] transition-colors cursor-pointer"
              >
                DONE / CLOSE
              </button>
            </div>
          </div>
        ) : (
          /* State 2: Booking Form */
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs sm:text-sm text-[#1A1A1A]/70 leading-relaxed">
              Fill in your details below. We will instantly format your appointment request and connect you with Dietitian Ranbir Virk on WhatsApp to confirm your slot.
            </p>

            {error && (
              <div className="p-3 bg-red-950/80 border border-red-500/50 text-red-200 text-xs font-mono">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="apt-name" className="block font-mono text-xs text-[#1A1A1A]/70 uppercase tracking-wider">
                Full Name <span className="text-[#FF971D]">*</span>
              </label>
              <input
                id="apt-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Gurpreet Singh"
                className="w-full bg-[#F9F6F7] border border-[#FFE8D6] focus:border-[#FF971D] focus:outline-hidden px-3.5 py-2.5 text-sm text-[#1A1A1A] placeholder-white/30 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="apt-phone" className="block font-mono text-xs text-[#1A1A1A]/70 uppercase tracking-wider">
                WhatsApp / Phone Number <span className="text-[#FF971D]">*</span>
              </label>
              <input
                id="apt-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 98765 43210"
                className="w-full bg-[#F9F6F7] border border-[#FFE8D6] focus:border-[#FF971D] focus:outline-hidden px-3.5 py-2.5 text-sm text-[#1A1A1A] placeholder-white/30 transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="apt-service" className="block font-mono text-xs text-[#1A1A1A]/70 uppercase tracking-wider">
                Consultation Goal / Category
              </label>
              <select
                id="apt-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full bg-[#FFFFFF] border border-[#FFE8D6] focus:border-[#FF971D] focus:outline-hidden px-3.5 py-2.5 text-sm text-[#1A1A1A] transition-colors"
              >
                {CONSULTATION_TYPES.map((type) => (
                  <option key={type} value={type} className="bg-[#FFFFFF] text-[#1A1A1A]">
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="apt-slot" className="block font-mono text-xs text-[#1A1A1A]/70 uppercase tracking-wider">
                  Preferred Time Slot
                </label>
                <select
                  id="apt-slot"
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full bg-[#FFFFFF] border border-[#FFE8D6] focus:border-[#FF971D] focus:outline-hidden px-3.5 py-2.5 text-sm text-[#1A1A1A] transition-colors"
                >
                  {TIME_SLOTS.map((s) => (
                    <option key={s} value={s} className="bg-[#FFFFFF] text-[#1A1A1A]">
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="apt-date" className="block font-mono text-xs text-[#1A1A1A]/70 uppercase tracking-wider">
                  Preferred Date (Optional)
                </label>
                <input
                  id="apt-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full bg-[#F9F6F7] border border-[#FFE8D6] focus:border-[#FF971D] focus:outline-hidden px-3.5 py-2 text-sm text-[#1A1A1A] transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="apt-notes" className="block font-mono text-xs text-[#1A1A1A]/70 uppercase tracking-wider">
                Specific Health Goal or Questions (Optional)
              </label>
              <textarea
                id="apt-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Weight loss with Indian vegetarian diet, desk job routine..."
                className="w-full bg-[#F9F6F7] border border-[#FFE8D6] focus:border-[#FF971D] focus:outline-hidden px-3.5 py-2 text-sm text-[#1A1A1A] placeholder-white/30 resize-none transition-colors"
              />
            </div>

            <p className="text-[11px] font-mono text-[#1A1A1A]/50 leading-relaxed">
              By submitting, your details will be opened in WhatsApp to message Team Dietitian Ranbir Virk (+91 79865 07960) for instant appointment scheduling.
            </p>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 font-mono text-xs font-semibold tracking-widest uppercase px-4 py-3.5 bg-[#FF971D] text-black hover:bg-[#FFE8D6] transition-colors cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4" />
              CONFIRM &amp; BOOK VIA WHATSAPP
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
