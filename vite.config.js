import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function hreflangPlugin() {
  return {
    name: 'inject-hreflang-links',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const isEn = ctx.filename.replace(/\\/g, '/').endsWith('/en/index.html');
        const idHref = isEn ? '../' : './';
        const enHref = isEn ? './' : './en/';
        const tags = [
          `    <link rel="alternate" hreflang="id" href="${idHref}" />`,
          `    <link rel="alternate" hreflang="en" href="${enHref}" />`,
          `    <link rel="alternate" hreflang="x-default" href="${enHref}" />`,
        ].join('\n');
        return html.replace('</head>', `${tags}\n  </head>`);
      },
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [hreflangPlugin()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    chunkSizeWarningLimit: 4000,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        en: path.resolve(__dirname, 'en/index.html'),
      },
    },
  },
});
