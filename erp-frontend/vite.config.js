import { defaultAllowedOrigins, defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,          // 👈 THIS IS REQUIRED
    port: 5173,
    strictPort: true,
    allowedHosts: 'all'
  }
})