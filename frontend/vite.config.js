// vite.config.js
// When running locally ("npm run dev"), every call to /api is passed on
// to the backend on port 3001. On Vercel, vercel.json does the same job.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
