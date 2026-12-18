import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Preserve upstream notices even when Vite minifies the integrated client script.
const banner = ['gsap-core.js', 'CSSPlugin.js']
  .map(
    (file) =>
      readFileSync(new URL('./node_modules/gsap/' + file, import.meta.url), 'utf8').match(
        /\/\*![\s\S]*?\*\//,
      )[0],
  )
  .join('\n');
export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
  vite: {
    server: { allowedHosts: true },
    build: { assetsInlineLimit: 0 },
    plugins: [
      tailwindcss(),
      {
        name: 'preserve-gsap-notices',
        enforce: 'post',
        generateBundle(_, bundle) {
          for (const chunk of Object.values(bundle)) {
            if (
              chunk.type === 'chunk' &&
              Object.keys(chunk.modules).some((id) => id.includes('/gsap/gsap-core.js'))
            )
              chunk.code = banner + '\n' + chunk.code;
          }
        },
      },
    ],
  },
});
