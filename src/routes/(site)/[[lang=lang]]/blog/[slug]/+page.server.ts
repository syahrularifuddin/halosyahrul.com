import { error } from '@sveltejs/kit';

import { relatedPosts } from '#lib/blog/view.ts';
import { isLang, type Lang, LOCALES } from '#lib/i18n.ts';
import { getAllPostParams, getPost, getPosts, getSeriesParts } from '#lib/server/content.ts';

/** `/{lang}/blog/{slug}` for both languages plus the bare English `/blog/{slug}`. */
export async function entries() {
  const all = await getAllPostParams();
  return [...all, ...all.filter((p) => p.lang === 'en').map(({ slug }) => ({ slug }))];
}

export async function load({ params }) {
  const lang = isLang(params.lang) ? params.lang : 'en';
  const post = await getPost(lang, params.slug);
  if (!post) error(404);
  const posts = await getPosts(lang);

  // front-matter slugs, kept only where that language's post really exists (so the language links never 404)
  const slugs: Partial<Record<Lang, string>> = {};
  for (const l of LOCALES) {
    const slug = l === lang ? post.meta.slugOriginal : post.meta.slug[l];
    if (slug && (l === lang || (await getPosts(l)).some((m) => m.slugOriginal === slug))) slugs[l] = slug;
  }

  return {
    post,
    lang,
    slugs,
    seriesParts: await getSeriesParts(post.meta, lang),
    related: relatedPosts(posts, post.meta.slugOriginal)
  };
}
