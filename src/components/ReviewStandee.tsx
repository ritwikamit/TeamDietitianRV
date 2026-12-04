import QRCode from 'qrcode'
import { Download, Printer } from 'lucide-react'
import { useEffect, useState } from 'react'

export function ReviewStandee() {
  const [qrDataUrl, setQrDataUrl] = useState<string>('')
  const [reviewPageUrl] = useState(() =>
    typeof window !== 'undefined' ? `${window.location.origin}/review` : 'https://team-dietitian-rv.vercel.app/review'
  )

  useEffect(() => {
    QRCode.toDataURL(reviewPageUrl, {
      width: 560,
      margin: 2,
      color: {
        dark: '#1A1A1A',
        light: '#FFFFFF',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {})
  }, [reviewPageUrl])

  const handlePrintPdf = () => {
    window.print()
  }

  const handleDownloadImage = () => {
    if (!qrDataUrl) return
    const canvas = document.createElement('canvas')
    canvas.width = 760
    canvas.height = 1040
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = '#FF971D'
    ctx.lineWidth = 8
    ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32)

    const qrImg = new Image()
    qrImg.onload = () => {
      const logoImg = new Image()
      logoImg.onload = () => {
        const logoH = 96
        const logoW = (logoImg.width / logoImg.height) * logoH
        ctx.drawImage(logoImg, (canvas.width - logoW) / 2, 64, logoW, logoH)
        drawTextAndQr()
      }
      logoImg.onerror = () => drawTextAndQr()
      logoImg.src = '/images/orange-logo.png'

      function drawTextAndQr() {
        if (!ctx) return
        ctx.textAlign = 'center'
        ctx.fillStyle = '#FF971D'
        ctx.font = 'bold 20px sans-serif'
        ctx.fillText('SCAN TO SHARE YOUR REVIEW', canvas.width / 2, 210)

        ctx.fillStyle = '#1A1A1A'
        ctx.font = 'bold 46px sans-serif'
        ctx.fillText('LOVED YOUR', canvas.width / 2, 275)
        ctx.fillText('CONSULTATION?', canvas.width / 2, 330)

        const qrSize = 400
        const qrX = (canvas.width - qrSize) / 2
        const qrY = 375
        ctx.fillStyle = '#FF971D'
        ctx.fillRect(qrX - 16, qrY - 16, qrSize + 32, qrSize + 32)
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(qrX - 8, qrY - 8, qrSize + 16, qrSize + 16)
        ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize)

        ctx.fillStyle = '#4A4A4A'
        ctx.font = '22px sans-serif'
        ctx.fillText('Point your phone camera at the QR code', canvas.width / 2, 855)
        ctx.fillText('to share your review in Hinglish or English.', canvas.width / 2, 888)

        ctx.strokeStyle = '#FFE8D6'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(64, 935)
        ctx.lineTo(canvas.width - 64, 935)
        ctx.stroke()

        ctx.font = 'bold 18px sans-serif'
        ctx.textAlign = 'left'
        ctx.fillStyle = '#555555'
        ctx.fillText('CHANDIGARH, INDIA', 64, 978)
        ctx.textAlign = 'right'
        ctx.fillStyle = '#FF971D'
        ctx.fillText('+91 79865 07960', canvas.width - 64, 978)

        const link = document.createElement('a')
        link.download = 'Team-Dietitian-Ranbir-Virk-Standee.png'
        link.href = canvas.toDataURL('image/png')
        link.click()
      }
    }
    qrImg.src = qrDataUrl
  }

  return (
    <section className="mt-14 pt-12 border-t border-[#FFE8D6] flex flex-col items-center text-center">
      <div className="mb-6 space-y-2">
        <p className="font-mono text-sm sm:text-base font-bold tracking-widest text-[#FFE8D6] uppercase">COUNTER DISPLAY // QR STANDEE</p>
        <h2 className="font-display text-3xl sm:text-4xl uppercase text-white">PRINTABLE CLINIC STANDEE</h2>
        <p className="text-white/90 text-xs sm:text-sm max-w-md mx-auto">
          Download as PNG or save as PDF for your desk. Scanning the QR opens this review page directly.
        </p>
      </div>

      {/* Centered Counter Standee Card */}
      <div
        id="printable-standee"
        className="mx-auto w-full max-w-[380px] bg-[#FFFFFF] border-2 border-[#FFE8D6] p-7 sm:p-9 flex flex-col items-center text-center shadow-2xl"
      >
        <img
          src="/images/orange-logo.png"
          alt="Dietitian Ranbir Virk — Transform With Nutrition"
          className="h-14 sm:h-16 w-auto object-contain mb-5"
        />

        <p className="font-mono text-[11px] font-bold tracking-[0.25em] text-[#FF971D] uppercase">SCAN TO SHARE YOUR REVIEW</p>
        <h3 className="font-display text-3xl uppercase text-[#1A1A1A] mt-1.5 leading-tight">
          LOVED YOUR CONSULTATION?
        </h3>

        <div className="my-6 p-3.5 bg-white border-4 border-[#FF971D] inline-flex items-center justify-center">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Scan to leave a review for Dietitian Ranbir Virk" className="w-48 h-48 sm:w-52 sm:h-52" />
          ) : (
            <div className="w-48 h-48 sm:w-52 sm:h-52 bg-neutral-200 animate-pulse" />
          )}
        </div>

        <p className="text-xs text-[#1A1A1A]/80 leading-relaxed max-w-[260px]">
          Point your phone camera at the QR code to write or speak a quick review in Hinglish or English.
        </p>

        <div className="mt-5 pt-4 border-t border-[#FFE8D6] w-full flex items-center justify-between font-mono text-[10px] font-semibold text-[#1A1A1A]/65 uppercase">
          <span>CHANDIGARH, INDIA</span>
          <span className="text-[#FF971D]">+91 79865 07960</span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 print:hidden">
        <button
          type="button"
          onClick={handleDownloadImage}
          disabled={!qrDataUrl}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#FFFFFF] text-[#FF971D] font-mono text-xs font-bold uppercase tracking-widest shadow-md hover:bg-[#1A1A1A] hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" />
          DOWNLOAD STANDEE (PNG)
        </button>
        <button
          type="button"
          onClick={handlePrintPdf}
          className="inline-flex items-center gap-2 px-5 py-3 border-2 border-white text-white font-mono text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-[#FF971D] transition-colors cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          SAVE PDF / PRINT
        </button>
      </div>
    </section>
  )
}
