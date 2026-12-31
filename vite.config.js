import { cwd } from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode, isSsrBuild }) => {
  const env = loadEnv(mode, cwd(), '')
  const proxyTarget = env.VITE_DEV_PROXY_TARGET || 'http://localhost:5000'

  return {
    plugins: [react()],

    server: {
      proxy: {
        // Proxies same-origin /api requests in local dev so CORS and HttpOnly
        // cookies work seamlessly against the local Express backend.
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },

    build: {
      target: ['es2022', 'chrome107', 'safari16', 'firefox104'],
      // scripts/prerender.mjs reads dist/.vite/manifest.json to find which CSS
      // and JS chunk each prerendered route needs.
      manifest: true,
      rollupOptions: isSsrBuild
        ? undefined
        : {
            output: {
              manualChunks(id) {
                if (!id.includes('node_modules')) return undefined
                if (
                  id.includes('/node_modules/react/') ||
                  id.includes('\\node_modules\\react\\') ||
                  id.includes('/node_modules/react-dom/') ||
                  id.includes('\\node_modules\\react-dom\\') ||
                  id.includes('/node_modules/scheduler/') ||
                  id.includes('\\node_modules\\scheduler\\')
                ) {
                  return 'react-vendor'
                }
                if (
                  id.includes('/node_modules/react-router') ||
                  id.includes('\\node_modules\\react-router')
                ) {
                  return 'router-vendor'
                }
                if (
                  id.includes('/node_modules/framer-motion') ||
                  id.includes('\\node_modules\\framer-motion')
                ) {
                  return 'motion-vendor'
                }
                return undefined
              },
            },
          },
    },

    ssr: {
      // The prerender runs the SSR bundle in plain Node, which cannot resolve
      // the bare CSS imports some dependencies ship (`swiper/css` and friends).
      // Bundling everything hands those to Vite instead, which knows what to do
      // with them. Build-time only — this has no bearing on the browser bundle.
      noExternal: true,
    },
  }
})
