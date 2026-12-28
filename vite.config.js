import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// One self-contained HTML file, fonts included. Not minified, so it stays readable.
export default defineConfig({
  plugins: [viteSingleFile()],
  build: { minify: false, assetsInlineLimit: 1_000_000 },
})
