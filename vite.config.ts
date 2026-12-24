import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import widgetRegistry from './plugins/widget-registry'
import customFields from './plugins/custom-fields-types'
import customTransformer from './plugins/custom-transformer'
import socketIOServer from './plugins/vite-socket-io'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    customFields(),
    customTransformer(),
    widgetRegistry(),
    socketIOServer(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
