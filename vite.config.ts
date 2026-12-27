import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Typefaces the first screen needs, by the start of their file names. */
const firstFonts = ['unbounded-latin-wght-normal', 'onest-latin-wght-normal']

/** Link previews need a full address. Vercel supplies the project's own; set SITE_URL on other hosts. */
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL: vercel } = process.env
const address = (SITE_URL ?? (vercel ? `https://${vercel}` : 'https://heavier.usethisweb.com')).replace(/\/$/, '')

function page(): Plugin {
  return {
    name: 'page',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const files = Object.keys(bundle ?? {}).filter(
          (file) => file.endsWith('.woff2') && firstFonts.some((font) => file.includes(font)),
        )
        return {
          html: html.replaceAll('%ADDRESS%', address),
          tags: files.map((file) => ({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `./${file}`, crossorigin: '' },
            injectTo: 'head' as const,
          })),
        }
      },
    },
  }
}

export default defineConfig({
  // Relative paths, so the build works on its own domain or inside a folder of another site.
  base: './',
  plugins: [react(), page()],
  // Older than Vite's default, for iPhones that stopped at iOS 15.
  // Pictures stay as files, so only the ones a player meets are downloaded.
  build: { target: ['es2020', 'safari15', 'chrome100', 'firefox100'], assetsInlineLimit: 0 },
})
