import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Cloudflare Web Analytics: cookieless, no personal data. Injected in production builds only. */
const cloudflareAnalytics = (token: string): Plugin => ({
  name: 'cloudflare-web-analytics',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'script',
      attrs: { defer: true, src: 'https://static.cloudflareinsights.com/beacon.min.js', 'data-cf-beacon': JSON.stringify({ token }) },
      injectTo: 'body',
    },
  ],
})

export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflareAnalytics('ba5fe0e30fdd474a8b74cd2d32772846')],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
