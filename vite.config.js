import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'ScanIt - Barcode Scanner',
        short_name: 'ScanIt',
        description: 'Scan barcode & QR code dengan cepat',
        start_url: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#faf7ff',
        theme_color: '#f0e6ff',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
  server: {
    host: true,
  },
});
