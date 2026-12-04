import type { Lang } from '#lib/i18n.ts';

export interface ContentSeries {
  id: string;
  title: string;
  part: number;
}

export interface ReadTime {
  text: string;
  minutes: number;
  words: number;
}

/** Post metadata as it reaches pages; built at prerender time. */
export interface PostMeta {
  title: string;
  slug: Partial<Record<Lang, string>>;
  /** this language's slug, or the file name when front-matter has none */
  slugOriginal: string;
  /** YYYY-MM-DD */
  date: string;
  description: string;
  keywords: string;
  tags: string[];
  image?: string;
  ogTitle?: string;
  series?: ContentSeries;
  readTime: ReadTime;
  isFeatured: boolean;
}

export interface TocItem {
  id: string;
  text: string;
  depth: 2 | 3;
}
