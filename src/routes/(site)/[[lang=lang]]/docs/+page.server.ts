import fs from 'node:fs/promises';

import { excerpt } from '#lib/docs/excerpt.ts';
import { isLang, langEntries } from '#lib/i18n.ts';

export const entries = langEntries;

/** The packages worth naming; versions come from package.json at build time. */
const STACK = [
  'svelte',
  '@sveltejs/kit',
  '@sveltejs/adapter-static',
  'vite',
  'typescript',
  'unified',
  'katex',
  'rehype-prism-plus'
] as const;

export type StackPackage = (typeof STACK)[number];

export async function load({ params }) {
  const pkg = JSON.parse(await fs.readFile('package.json', 'utf8')) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const all = { ...pkg.dependencies, ...pkg.devDependencies };
  const read = (file: string, marker: string) => fs.readFile(file, 'utf8').then((src) => excerpt(src, marker), () => null);
  return {
    lang: isLang(params.lang) ? params.lang : 'en',
    date: new Date().toISOString(),
    stack: STACK.map((name) => ({ name, version: all[name] ?? 'not installed' })),
    snippets: [
      { file: 'src/lib/server/content.ts', code: await read('src/lib/server/content.ts', 'export async function getAllPostParams') },
      { file: 'src/routes/(site)/[[lang=lang]]/blog/[slug]/+page.server.ts', code: await read('src/routes/(site)/[[lang=lang]]/blog/[slug]/+page.server.ts', 'export async function entries') }
    ].filter((s): s is { file: string; code: string } => s.code !== null)
  };
}
