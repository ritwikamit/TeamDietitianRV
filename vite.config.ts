import fs from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const FALLBACK_OG_IMAGE =
  'https://raw.githubusercontent.com/ritwikamit/TeamDietitianRV/main/public/images/og-preview.jpg'

function injectSiteUrlsPlugin(): Plugin {
  const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
  const origin = host ? (host.startsWith('http') ? host : `https://${host}`) : 'https://team-dietitian-rv.vercel.app'
  const ogImageUrl = host ? `${origin}/images/og-preview.jpg` : FALLBACK_OG_IMAGE

  return {
    name: 'inject-site-urls',
    transformIndexHtml(html) {
      return html.replaceAll('__OG_IMAGE_URL__', ogImageUrl)
    },
    closeBundle() {
      const sitemapPath = path.resolve(process.cwd(), 'dist', 'sitemap.xml')
      if (fs.existsSync(sitemapPath)) {
        const xml = fs.readFileSync(sitemapPath, 'utf8').replaceAll('__SITE_ORIGIN__', origin)
        fs.writeFileSync(sitemapPath, xml, 'utf8')
      }
      const robotsPath = path.resolve(process.cwd(), 'dist', 'robots.txt')
      if (fs.existsSync(robotsPath)) {
        const txt = fs.readFileSync(robotsPath, 'utf8').replace('Sitemap: /sitemap.xml', `Sitemap: ${origin}/sitemap.xml`)
        fs.writeFileSync(robotsPath, txt, 'utf8')
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), injectSiteUrlsPlugin()],
})
