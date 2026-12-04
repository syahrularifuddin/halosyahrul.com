import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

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
    })
  ],
  test: {
    expect: { requireAssertions: true },
    include: ['src/**/*.test.ts'],
    environment: 'node'
  }
});
