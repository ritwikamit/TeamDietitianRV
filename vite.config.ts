import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const FALLBACK_OG_IMAGE =
  'https://raw.githubusercontent.com/ritwikamit/TeamDietitianRV/main/public/images/og-preview.jpg'

function injectOgImagePlugin(): Plugin {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
  const ogImageUrl = host ? `https://${host}/images/og-preview.jpg` : FALLBACK_OG_IMAGE

  return {
    name: 'inject-og-image',
    transformIndexHtml(html) {
      return html.replaceAll('__OG_IMAGE_URL__', ogImageUrl)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), injectOgImagePlugin()],
})
