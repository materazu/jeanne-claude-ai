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
  plugins: [react(), tailwindcss(), cloudflareAnalytics('6fae9a4679a145c39c7beb51d320c646')],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
