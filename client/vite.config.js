import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The proxy lets the browser call /api on the Vite port, so the API needs no CORS setup
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:5000' } },
});
