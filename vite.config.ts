import { sveltekit } from '@sveltejs/kit/vite'
import { defineConfig } from 'vite'
import wasm from 'vite-plugin-wasm'
import topLevelAwait from 'vite-plugin-top-level-await'

export default defineConfig({
  plugins: [topLevelAwait(), sveltekit(), wasm()],
  resolve: {
    alias: {
      '@dimforge/rapier3d': '@dimforge/rapier3d/rapier.js',
    },
  },
})
