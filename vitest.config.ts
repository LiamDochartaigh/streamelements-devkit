import { existsSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'

// Only there for those who keep their own widget helpers in the kit; it is not part of this repo.
const widgetSetup = 'src/widgets/_utils/__tests__/setup.ts'

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  test: {
    environment: 'node',
    setupFiles: existsSync(widgetSetup) ? [widgetSetup] : [],
  }
})
