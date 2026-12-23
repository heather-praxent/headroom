import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/lib/__tests__/**/*.test.ts', 'api/__tests__/**/*.test.ts'],
  },
})
