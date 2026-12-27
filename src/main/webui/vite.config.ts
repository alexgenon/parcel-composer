/// <reference types="vitest/config" />
import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import {VitePWA} from 'vite-plugin-pwa'

export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            // Same behaviour as the former workbox-webpack-plugin GenerateSW setup.
            registerType: 'autoUpdate',
            manifest: false, // public/manifest.json is served as-is
            workbox: {
                // The default (js, css, html) would leave the self-hosted fonts and the logo out of the
                // offline cache. The ten woff2 files weigh about 116 KB together.
                globPatterns: ['**/*.{js,css,html,woff2,png,ico}'],
                clientsClaim: true,
                skipWaiting: true,
                // No SPA navigation fallback: navigations must reach the backend, which runs the OIDC
                // code flow (redirect to Google, ?code= callback on "/") and /api/logout.
                navigateFallback: null,
                runtimeCaching: [
                    {urlPattern: /\/api\//, handler: 'NetworkFirst'},
                    {urlPattern: /\//, handler: 'StaleWhileRevalidate'},
                ],
            },
        }),
    ],
    server: {
        // Quinoa proxies to this port: keep in sync with quarkus.quinoa.dev-server.port
        port: 3001,
        strictPort: true,
    },
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: ['./src/setupTests.ts'],
    },
})
