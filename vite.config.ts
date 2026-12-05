import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

// Preload the font files the first screen needs, per language. The server keeps
// only the links whose data-font-lang matches the page (renderHeadForRoute).
const CRITICAL_FONTS: Record<'en' | 'el', RegExp[]> = {
  en: [/manrope-latin-400-normal-.*\.woff2$/, /manrope-latin-500-normal-.*\.woff2$/, /space-grotesk-latin-500-normal-.*\.woff2$/],
  el: [/manrope-greek-400-normal-.*\.woff2$/, /manrope-greek-500-normal-.*\.woff2$/, /manrope-greek-600-normal-.*\.woff2$/],
};
function preloadCriticalFonts(): Plugin {
  return {
    name: 'preload-critical-fonts',
    apply: 'build',
    transformIndexHtml(_html, ctx) {
      const files = Object.keys(ctx.bundle ?? {});
      return (Object.keys(CRITICAL_FONTS) as Array<'en' | 'el'>).flatMap((lang) =>
        CRITICAL_FONTS[lang].flatMap((pattern) => files.filter((file) => pattern.test(file)).map((file) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: '/' + file, crossorigin: '', 'data-font-lang': lang },
          injectTo: 'head' as const,
        }))));
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), preloadCriticalFonts()],
    build: {
      // Keep fonts as separate cacheable files: inlining them as base64 made
      // the render-blocking stylesheet much larger. Other small assets inline as usual.
      assetsInlineLimit: (file: string) => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
