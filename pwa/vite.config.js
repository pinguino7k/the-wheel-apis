// PWA de The Wheel (React + Vite). En desarrollo las APIs se piden al gateway (3020).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const GATEWAY = process.env.GATEWAY_URL || 'http://localhost:3020';
// API GraphQL de The Wheel (Apollo Server de la actividad de GraphQL)
const GRAPHQL = process.env.GRAPHQL_URL || 'http://localhost:4000';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'The Wheel - Estrategia de opciones',
        short_name: 'The Wheel',
        description: 'Gestion y monitoreo de la estrategia The Wheel (Cash-Secured Put y Covered Call) en modo paper.',
        lang: 'es-MX',
        start_url: '/',
        display: 'standalone',
        background_color: '#0b1220',
        theme_color: '#0b1220',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        navigateFallbackDenylist: [/^\/api/, /^\/graphql/, /^\/api-docs/, /^\/health/, /^\/metrics/, /^\/usage/],
        runtimeCaching: [
          {
            // Consultas GET a las APIs: primero red, si no hay conexion se usa la ultima respuesta
            urlPattern: ({ url, request }) => url.pathname.startsWith('/api/') && request.method === 'GET',
            handler: 'NetworkFirst',
            options: { cacheName: 'the-wheel-api', networkTimeoutSeconds: 4, expiration: { maxEntries: 100, maxAgeSeconds: 86400 } }
          }
        ]
      }
    })
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': GATEWAY,
      '/health': GATEWAY,
      '/usage': GATEWAY,
      '/graphql': GRAPHQL
    }
  }
});
