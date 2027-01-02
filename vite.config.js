import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    allowedHosts: true,
    open: false,
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8002',
        changeOrigin: true,
      },
    },
    watch: {
      ignored: ['**/datasets/**', '**/.venv/**', '**/ml/**', '**/backend/**', '**/data_pipeline/**'],
    },
  },
});
