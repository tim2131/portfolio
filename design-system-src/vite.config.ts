import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 放在作品集網址底下的子資料夾（/portfolio/design-system/），所以用相對路徑
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', assetsDir: 'assets', sourcemap: false, chunkSizeWarningLimit: 800 },
})
