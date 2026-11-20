import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const LOCAL_TENANT = "dev";

const isDev = process.env.NODE_ENV !== "production";

export default defineConfig({
  plugins: [react()],

  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,

    allowedHosts: [
      "localhost",
      "127.0.0.1",
      // ── Clients ──────────────────────
      "client0.bellaryinfotech.com",
      "client1.bellaryinfotech.com",
      "client2.bellaryinfotech.com",
      // ── Environments ─────────────────
      "dev.bellaryinfotech.com",
      "uat.bellaryinfotech.com",
      "prod.bellaryinfotech.com",
      "demo.bellaryinfotech.com",
    ],

    proxy: {
      "/api": {
 
        target: "http://localhost:5511",
 
        target: "http://localhost:5511",
 
        changeOrigin: true,
        secure: false,
        headers: {
          "X-Tenant-ID": LOCAL_TENANT
        },
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            console.log(`[PROXY] ${req.method} ${req.url} → tenant: ${LOCAL_TENANT}`);
          });
        }
      }
    }
  },

  preview: {
    port: 5173,
    host: "0.0.0.0",
    proxy: {
      "/api": {
 
        target: "http://localhost:5511",
 
        target: "http://localhost:5511",
 
        changeOrigin: true,
        secure: false,
        headers: {
          "X-Tenant-ID": LOCAL_TENANT
        }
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