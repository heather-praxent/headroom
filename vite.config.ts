import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // Node by default. Component tests opt in with `// @vitest-environment jsdom`.
    environment: 'node',
    include: [
      'src/**/__tests__/**/*.test.{ts,tsx}',
      'api/__tests__/**/*.test.ts',
    ],
    setupFiles: ['src/test/setup.ts'],
  },
})
