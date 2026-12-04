import { error } from '@sveltejs/kit';

import { isLang } from '#lib/i18n.ts';
import { getAllPostParams, getPost } from '#lib/server/content.ts';

export async function entries() {
  return getAllPostParams();
}

export async function load({ params }) {
  const lang = isLang(params.lang) ? params.lang : 'en';
  const post = await getPost(lang, params.slug);
  if (!post) error(404);
  return { post, lang };
}
