import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    noDiscovery: true
  },
  server: {
    port: 5175
  },
  preview: {
    port: 5175
  }
});
