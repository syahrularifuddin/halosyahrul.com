import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

/** Hashes of the inline scripts in app.html (the pre-paint theme script); Kit hashes only the scripts it writes itself. */
const appHtmlScriptHashes = [...readFileSync('src/app.html', 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
  ([, body]) => `sha256-${createHash('sha256').update(body!).digest('base64')}` as const
);

export default defineConfig({
  plugins: [
    sveltekit({
      compilerOptions: {
        runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
      },
      adapter: adapter(),
      // Root-relative asset URLs: /404.html is served for any unmatched path, so `./_app/…` would break on nested paths.
      paths: { relative: false },
      prerender: {
        handleHttpError: 'fail',
        handleMissingId: 'fail'
      },
      // Same origin only. Prerendered pages get this as a <meta http-equiv>, where
      // frame-ancestors is ignored, so the web server also sends it as a header.
      csp: {
        mode: 'hash',
        directives: {
          'default-src': ['self'],
          'script-src': ['self', ...appHtmlScriptHashes],
          // style="" attributes (app.html, Svelte style: directives) cannot be hashed
          'style-src': ['self', 'unsafe-inline'],
          'img-src': ['self', 'data:'],
          'font-src': ['self'],
          'connect-src': ['self'],
          'frame-ancestors': ['none'],
          'base-uri': ['self'],
          'form-action': ['self'],
          'object-src': ['none']
        }
      }
    })
  ],
  // never inline assets as data: URIs (KaTeX fonts would break font-src 'self')
  build: { assetsInlineLimit: 0 },
  test: {
    expect: { requireAssertions: true },
    include: ['src/**/*.test.ts'],
    environment: 'node'
  }
});
