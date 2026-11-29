export const WHATSAPP_NUMBER = '917986507960'
export const WHATSAPP_DIRECT =
  "https://wa.me/917986507960?text=Hello%20Team%20Dietitian%20Ranbir%20Virk%2C%20I'd%20like%20to%20know%20more%20about%20your%20nutrition%20consultation%20options."

export function buildWhatsAppUrl(name: string, contact: string, interest: string) {
  const labelMap: Record<string, string> = {
    'everyday-nutrition': 'Everyday nutrition',
    'weight-management': 'Weight management',
    'fitness-nutrition': 'Fitness nutrition',
    'not-sure': 'Not sure yet',
  }
  const topic = labelMap[interest] ?? interest
  const text = `Hello Team Dietitian Ranbir Virk, I'd like to know more about your nutrition consultation options.\nName: ${name}\nContact: ${contact}\nInterest: ${topic}`
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
}
