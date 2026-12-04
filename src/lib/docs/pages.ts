import type { IconName } from '#lib/icons.ts';

/** The five docs pages, in tab order. Not in the header or sitemap; linked from the footer. */
export const DOCS_PAGES = [
  { key: 'overview', href: '/docs', icon: 'book-open' },
  { key: 'pipeline', href: '/docs/content-pipeline', icon: 'workflow' },
  { key: 'colors', href: '/docs/colors', icon: 'palette' },
  { key: 'typography', href: '/docs/typography', icon: 'type' },
  { key: 'components', href: '/docs/components', icon: 'component' }
] as const satisfies readonly { key: string; href: string; icon: IconName }[];

export type DocsPageKey = (typeof DOCS_PAGES)[number]['key'];

/** Labels shared by every docs page: the tab row and the page eyebrow. */
export const DOCS_LOCALES = {
  eyebrow: { en: 'how this site works', id: 'cara kerja situs ini' },
  navLabel: { en: 'Docs pages', id: 'Halaman docs' },
  overview: { en: 'Overview', id: 'Overview' },
  pipeline: { en: 'Content pipeline', id: 'Content pipeline' },
  colors: { en: 'Colors', id: 'Warna' },
  typography: { en: 'Typography', id: 'Typography' },
  components: { en: 'Components', id: 'Components' }
};
