// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy API calls to the Java backend (avoids CORS in dev)
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  preview: {
    port: 80,       // Docker runs the preview on port 80
    host: '0.0.0.0',
  },
  build: {
    outDir: 'dist',
    sourcemap: false,   // Set to true if you need source maps in production
    rollupOptions: {
      output: {
        // Split vendor chunks for better caching
        manualChunks: {
          react:    ['react', 'react-dom', 'react-router-dom'],
          recharts: ['recharts'],
          axios:    ['axios'],
        },
      },
    },
  },
});