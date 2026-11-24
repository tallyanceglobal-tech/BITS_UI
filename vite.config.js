import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Single environment: dev.bellaryinfotech.com
// Local dev: /api calls are proxied to the backend running on this machine.
const BACKEND = "http://localhost:5511";

export default defineConfig({
  plugins: [react()],

  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    allowedHosts: [
      "localhost",
      "127.0.0.1",
      "dev.bellaryinfotech.com",
    ],
    proxy: {
      "/api": {
        target: BACKEND,
        changeOrigin: true,
        secure: false,
      }
    }
  },

  preview: {
    port: 5173,
    host: "0.0.0.0",
    proxy: {
      "/api": {
        target: BACKEND,
        changeOrigin: true,
        secure: false,
      }
    }
  },

  build: {
    outDir: "dist",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom"]
        }
      }
    }
  }
})
