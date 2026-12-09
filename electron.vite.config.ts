import { resolve } from 'node:path';
import { defineConfig } from 'electron-vite';
import type { Plugin } from 'vite';

/**
 * Production CSP is in the renderer HTML. In dev we additionally allow the
 * Vite HMR websocket/localhost origins — never in production (plan Phase 2).
 */
function devCsp(): Plugin {
  return {
    name: 'msp-dev-csp',
    apply: 'serve',
    transformIndexHtml(html: string): string {
      return html.replace(
        "connect-src 'self';",
        "connect-src 'self' ws://localhost:* http://localhost:*;",
      );
    },
  };
}

export default defineConfig({
  main: {
    build: {
      rollupOptions: {
        input: { index: resolve(__dirname, 'src/main/index.ts') },
      },
    },
  },
  preload: {
    build: {
      rollupOptions: {
        input: { index: resolve(__dirname, 'src/preload/index.ts') },
      },
    },
  },
  renderer: {
    root: resolve(__dirname, 'src/renderer/dashboard'),
    plugins: [devCsp()],
    build: {
      rollupOptions: {
        input: { index: resolve(__dirname, 'src/renderer/dashboard/index.html') },
      },
    },
  },
});
