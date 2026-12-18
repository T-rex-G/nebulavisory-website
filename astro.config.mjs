import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
  vite: {
    server: { allowedHosts: true },
    build: { assetsInlineLimit: 0 },
    plugins: [tailwindcss()],
  },
});
