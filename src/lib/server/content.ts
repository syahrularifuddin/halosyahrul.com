import fs from 'node:fs/promises';
import path from 'node:path';

import matter from 'gray-matter';
import readingTime from 'reading-time';

import type { PostMeta, ReadTime } from '#lib/blog/types.ts';
import { sortByDateDesc } from '#lib/blog/search.ts';
import { getTableOfContents } from '#lib/blog/toc.ts';
import { type Lang, LOCALES } from '#lib/i18n.ts';

import { renderMarkdown, stripJsxComments } from './markdown';

const CONTENTS_DIR = path.join(process.cwd(), 'src', 'contents');
const POSTS_DIR = path.join(CONTENTS_DIR, 'posts');

export interface PageContent {
  meta: Record<string, unknown> & { title?: string; description?: string; keywords?: string; tags?: string[]; date?: string; currently?: string };
  html: string;
}

export interface Post {
  meta: PostMeta;
  html: string;
  toc: ReturnType<typeof getTableOfContents>;
}

function isoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return new Date(String(value)).toISOString().slice(0, 10);
}

function readTimeOf(body: string): ReadTime {
  const { text, minutes, words } = readingTime(body);
  return { text, minutes, words };
}

async function readFeatured(): Promise<Partial<Record<Lang, string[]>>> {
  try {
    return JSON.parse(await fs.readFile(path.join(POSTS_DIR, 'featured.json'), 'utf8'));
  } catch {
    return {};
  }
}

async function listPostFiles(lang: Lang): Promise<string[]> {
  const files = await fs.readdir(path.join(POSTS_DIR, lang)).catch(() => [] as string[]);
  return pickPostSources(files);
}

/** Markdown sources; `{slug}.generated.mdx` is a fallback, used only when there is no hand-written `{slug}.md|.mdx`. */
export function pickPostSources(files: string[]): string[] {
  const sources = files.filter((file) => /\.mdx?$/.test(file));
  return sources.filter((file) => !file.endsWith('.generated.mdx') || !sources.some((other) => other !== file && fileSlugOf(other) === fileSlugOf(file)));
}

export function fileSlugOf(file: string): string {
  return file.replace(/(\.generated)?\.mdx?$/, '');
}

function toMeta(data: Record<string, unknown>, body: string, file: string, lang: Lang, featured: string[]): PostMeta {
  const fileSlug = fileSlugOf(file);
  const slug = (data.slug ?? {}) as Partial<Record<Lang, string>>;
  return {
    title: String(data.title ?? ''),
    slug,
    slugOriginal: slug[lang] || fileSlug,
    date: isoDate(data.date),
    description: String(data.description ?? ''),
    keywords: String(data.keywords ?? ''),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    image: data.image ? String(data.image) : undefined,
    ogTitle: data.ogTitle ? String(data.ogTitle) : undefined,
    series: data.series as PostMeta['series'],
    readTime: readTimeOf(body),
    isFeatured: featured.includes(fileSlug)
  };
}

const metaCache = new Map<Lang, Promise<{ meta: PostMeta; file: string }[]>>();

function loadPostMetas(lang: Lang) {
  let cached = metaCache.get(lang);
  if (!cached) {
    cached = (async () => {
      const featured = (await readFeatured())[lang] ?? [];
      const files = await listPostFiles(lang);
      return Promise.all(
        files.map(async (file) => {
          const { data, content } = matter(await fs.readFile(path.join(POSTS_DIR, lang, file), 'utf8'));
          return { meta: toMeta(data, content, file, lang, featured), file };
        })
      );
    })();
    metaCache.set(lang, cached);
  }
  return cached;
}

/** Every post of a language, newest first. */
export async function getPosts(lang: Lang): Promise<PostMeta[]> {
  return sortByDateDesc((await loadPostMetas(lang)).map(({ meta }) => meta));
}

export async function getPost(lang: Lang, slug: string): Promise<Post | null> {
  const entry = (await loadPostMetas(lang)).find(({ meta }) => meta.slugOriginal === slug);
  if (!entry) return null;
  const { content } = matter(await fs.readFile(path.join(POSTS_DIR, lang, entry.file), 'utf8'));
  return { meta: entry.meta, html: await renderMarkdown(content, lang), toc: getTableOfContents(stripJsxComments(content)) };
}

/** Raw markdown body (comments stripped) for feeds. */
export async function getPostBody(lang: Lang, slug: string): Promise<string> {
  const entry = (await loadPostMetas(lang)).find(({ meta }) => meta.slugOriginal === slug);
  if (!entry) return '';
  return stripJsxComments(matter(await fs.readFile(path.join(POSTS_DIR, lang, entry.file), 'utf8')).content);
}

/** Every part of the post's series in the same language, by part. */
export async function getSeriesParts(meta: PostMeta, lang: Lang): Promise<PostMeta[]> {
  if (!meta.series?.id) return [];
  return (await getPosts(lang))
    .filter((m) => m.series?.id === meta.series?.id)
    .sort((a, b) => (a.series?.part ?? 0) - (b.series?.part ?? 0));
}

/** `{ lang, slug }` for every post of every language. */
export async function getAllPostParams(): Promise<{ lang: Lang; slug: string }[]> {
  const all = await Promise.all(LOCALES.map(async (lang) => (await getPosts(lang)).map((m) => ({ lang, slug: m.slugOriginal }))));
  return all.flat();
}

/** `contents/{dir}/{lang}.md`, falling back to any markdown file in the directory. */
export async function getPageContent(dir: 'home' | 'about' | 'now', lang: Lang): Promise<PageContent> {
  const full = path.join(CONTENTS_DIR, dir);
  const files = await fs.readdir(full);
  const file = files.find((f) => f.endsWith(`${lang}.md`) || f.endsWith(`${lang}.mdx`)) ?? files.find((f) => /\.mdx?$/.test(f));
  if (!file) throw new Error(`No content found in ${full}`);
  const { data, content } = matter(await fs.readFile(path.join(full, file), 'utf8'));
  const meta = { ...data, date: data.date ? isoDate(data.date) : undefined } as PageContent['meta'];
  return { meta, html: await renderMarkdown(content, lang) };
}
