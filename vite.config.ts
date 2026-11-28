import { defineConfig, type Plugin } from 'vite';

function githubRootReady(): Plugin {
  return {
    name: 'rubik-lab-github-root-ready',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        let normalized = html
          .replace(/(href|src)="(\.\/favicon\.svg|\.\/assets\/[^"]+\.svg|data:image\/svg\+xml[^"]*)"/gi, '$1="/favicon.svg"')
          .replace(/href="\.\/manifest\.webmanifest"/gi, 'href="/manifest.webmanifest"');
        if (normalized.includes('/src/main.ts')) return normalized;
        normalized = normalized
          .replace(/\s*<script\b[^>]*src="\.\/assets\/[^"]+\.js"[^>]*><\/script>/gi, '')
          .replace(/\s*<link\b[^>]*href="\.\/assets\/[^"]+\.css"[^>]*>/gi, '')
          .replace('</body>', '  <script type="module" src="/src/main.ts"></script>\n</body>');
        return normalized;
      },
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [githubRootReady()],
  build: {
    emptyOutDir: true,
    assetsInlineLimit: (file) => file.endsWith('.woff2') || undefined,
    modulePreload: false,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/rubik-lab.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/rubik-lab.[ext]',
      },
    },
  },
});
