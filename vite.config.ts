/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const DEFAULT_API_TARGET = 'https://gradflow-backend.onrender.com';
const DEFAULT_CHAT_TARGET = 'http://localhost:8000';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_');
  const apiTarget = env.VITE_API_PROXY_TARGET || DEFAULT_API_TARGET;
  const chatTarget = env.VITE_CHAT_PROXY_TARGET || DEFAULT_CHAT_TARGET;

  return {
    plugins: [react(), tailwindcss()],
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.ts'],
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      // Forward /api to the backend so the session and CSRF cookies are same-origin in dev.
      proxy: {
        // Gale Assistant chat API: /chat/api/... -> <chatbot>/api/..., same-origin like on Vercel.
        '/chat': {
          target: chatTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/chat/, ''),
        },
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          secure: true,
          cookieDomainRewrite: '',
          // The backend only accepts writes from its approved origins and rejects
          // http://localhost with CSRF_VALIDATION_FAILED. In development the proxy
          // presents the backend's own origin, as Swagger does. Production must
          // be served from an origin the backend team has approved.
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              if (proxyReq.getHeader('origin')) proxyReq.setHeader('origin', apiTarget);
              if (proxyReq.getHeader('referer')) proxyReq.setHeader('referer', `${apiTarget}/`);
            });
          },
        },
      },
    },
  };
});
