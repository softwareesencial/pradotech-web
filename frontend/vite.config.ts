import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    server: {
      port: 5174,
      host: true,
      // In dev the browser calls /api/* on this origin and Vite forwards it to the web backend (no CORS needed)
      proxy: {
        '/api': {
          target: env.DEV_API_TARGET || 'http://localhost:3100',
          changeOrigin: true,
        },
      },
    },
  };
});
