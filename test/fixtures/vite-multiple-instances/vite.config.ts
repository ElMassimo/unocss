import UnoCSS from '@unocss/vite'
import { defineConfig } from 'vite'
import { presetUno } from 'unocss'

export default defineConfig({
  plugins: [
    UnoCSS({
      name: 'admin',
      presets: [presetUno()],
      rules: [
        ['admin-special', { color: 'red' }],
      ],
    }),
    UnoCSS({
      name: 'public',
      presets: [presetUno()],
      rules: [
        ['public-special', { color: 'blue' }],
      ],
    }),
  ],
})
