import type { SearchIndex } from '#lib/blog/search-index.ts';
import { matchesPostQuery } from '#lib/blog/search.ts';
import { type Lang, localizePath } from '#lib/i18n.ts';
import type { IconName } from '#lib/icons.ts';

/** Strings carried over verbatim from the old `CommandPalette.locales.ts`. */
export const PALETTE_LOCALES = {
  title: { en: 'Command palette', id: 'Command palette' },
  placeholder: { en: 'Search posts or jump to a page...', id: 'Cari tulisan atau buka halaman...' },
  pages: { en: 'Pages', id: 'Halaman' },
  actions: { en: 'Actions', id: 'Aksi' },
  posts: { en: 'Posts', id: 'Tulisan' },
  toggleTheme: { en: 'Switch to dark theme', id: 'Ganti ke tema gelap' },
  toggleThemeLight: { en: 'Switch to light theme', id: 'Ganti ke tema terang' },
  switchLanguage: { en: 'Baca dalam Bahasa Indonesia', id: 'Read in English' },
  loading: { en: 'Loading posts...', id: 'Memuat tulisan...' },
  empty: { en: 'Nothing matches that. Try another word.', id: 'Tidak ada yang cocok. Coba kata lain.' },
  hintNavigate: { en: 'to move', id: 'pindah' },
  hintSelect: { en: 'to open', id: 'buka' },
  hintClose: { en: 'to close', id: 'tutup' }
};

export type PaletteGroup = 'pages' | 'actions' | 'posts';

export interface PaletteItem {
  id: string;
  group: PaletteGroup;
  label: string;
  hint?: string;
  icon: IconName;
  /** where the item navigates; absent for the theme toggle */
  href?: string;
}

/** Labels are English in both languages; the resume has no `/id` variant. */
const PAGES: { label: string; href: string; icon: IconName; localized: boolean }[] = [
  { label: 'Home', href: '/', icon: 'house', localized: true },
  { label: 'Portfolio', href: '/portfolio', icon: 'briefcase', localized: true },
  { label: 'Blog', href: '/blog', icon: 'pen-tool', localized: true },
  { label: 'Now', href: '/now', icon: 'clock', localized: true },
  { label: 'About', href: '/about', icon: 'user', localized: true },
  { label: 'Resume', href: '/resume', icon: 'file-text', localized: false }
];

export const MAX_POSTS = 8;

export interface PaletteInput {
  query: string;
  lang: Lang;
  pathname: string;
  /** slug per language of the post being viewed, null elsewhere */
  postSlugs: Partial<Record<Lang, string>> | null;
  dark: boolean;
  index: SearchIndex | null;
}

/** Pages, then actions, then (only while typing) up to 8 matching posts of the current language. */
export function paletteItems(input: PaletteInput, t: Record<keyof typeof PALETTE_LOCALES, string>): PaletteItem[] {
  const { query, lang, pathname, postSlugs, dark, index } = input;
  const other: Lang = lang === 'en' ? 'id' : 'en';
  const q = query.trim().toLowerCase();

  const pages: PaletteItem[] = PAGES.map((page) => ({
    id: `page:${page.href}`,
    group: 'pages',
    label: page.label,
    icon: page.icon,
    href: page.localized ? localizePath(page.href, lang) : page.href
  }));

  // on a post the other language has its own slug (hidden when there is none); elsewhere the same path
  const otherSlug = postSlugs?.[other];
  const languageHref = postSlugs ? otherSlug && localizePath(`/blog/${otherSlug}`, other) : localizePath(pathname, other);

  const actions: PaletteItem[] = [
    { id: 'action:theme', group: 'actions', label: dark ? t.toggleThemeLight : t.toggleTheme, icon: dark ? 'sun' : 'moon' },
    ...(languageHref
      ? [{ id: 'action:language', group: 'actions' as const, label: t.switchLanguage, hint: other.toUpperCase(), icon: 'languages' as const, href: languageHref }]
      : [])
  ];

  const posts: PaletteItem[] = q
    ? (index?.[lang] ?? [])
        .filter((post) => matchesPostQuery(post, query))
        .slice(0, MAX_POSTS)
        .map((post) => ({
          id: `post:${post.slug}`,
          group: 'posts',
          label: post.title,
          hint: post.date,
          icon: 'pen-tool',
          href: localizePath(`/blog/${post.slug}`, lang)
        }))
    : [];

  const matchLabel = (item: PaletteItem) => !q || item.label.toLowerCase().includes(q);
  return [...pages.filter(matchLabel), ...actions.filter(matchLabel), ...posts];
}
