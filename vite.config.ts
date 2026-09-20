import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // GitHub Pages 등 어떤 하위 경로에 배포되어도 자산 경로가 깨지지 않도록 상대경로 사용
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: false,
    open: true,
  },
  test: {
    globals: true,
    environment: 'node',
  },
})
