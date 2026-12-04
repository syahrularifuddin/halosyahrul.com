import { error } from '@sveltejs/kit';

import { isLang } from '#lib/i18n.ts';
import { getAllPostParams, getPost } from '#lib/server/content.ts';

/** `/{lang}/blog/{slug}` for both languages plus the bare English `/blog/{slug}`. */
export async function entries() {
  const all = await getAllPostParams();
  return [...all, ...all.filter((p) => p.lang === 'en').map(({ slug }) => ({ slug }))];
}

export async function load({ params }) {
  const lang = isLang(params.lang) ? params.lang : 'en';
  const post = await getPost(lang, params.slug);
  if (!post) error(404);
  return { post, lang };
}
