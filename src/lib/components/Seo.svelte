<script lang="ts">
  import { HTML_LANG, LANGUAGE_LABEL, type Lang, localizePath, OG_LOCALE } from '#lib/i18n.ts';
  import { AUTHOR_NAME, PRODUCTION_URL, SITE_NAME } from '#lib/site.ts';

  interface Props {
    title: string;
    description?: string;
    lang: Lang;
    /** language-neutral path, e.g. `/about` */
    path: string;
    /** per-language paths when they differ (posts); `null` skips hreflang */
    alternates?: Partial<Record<Lang, string>> | null;
    image?: string;
    date?: string;
    tags?: string[];
    keywords?: string;
    noindex?: boolean;
  }

  let {
    title,
    description = 'Personal site and blog of Syahrul Arifuddin.',
    lang,
    path,
    alternates,
    image,
    date,
    tags = [],
    keywords = '',
    noindex = false
  }: Props = $props();

  const fullTitle = $derived(`${title} | ${SITE_NAME}`);
  const links = $derived(alternates === null ? {} : (alternates ?? { en: localizePath(path, 'en'), id: localizePath(path, 'id') }));
  const canonical = $derived(PRODUCTION_URL + (links[lang] ?? localizePath(path, lang)).replace(/^\/$/, ''));
  const ogImage = $derived(image ?? `${PRODUCTION_URL}/media/og/og-default.png`);
  const keywordList = $derived(
    [...tags, keywords].filter(Boolean).join(', ') + ', syahrul arifuddin, syahrul, halo syahrul, halosyahrul, halosyahrul.com, developer, programmer'
  );
</script>

<svelte:head>
  <title>{fullTitle}</title>
  <meta name="description" content={description} />
  <meta name="keywords" content={keywordList} />
  <meta name="author" content={AUTHOR_NAME} />
  <meta name="language" content={LANGUAGE_LABEL[lang]} />
  <meta name="robots" content={noindex ? 'noindex' : 'index, follow'} />
  <link rel="author" href={PRODUCTION_URL} />
  {#if !noindex}
    <link rel="canonical" href={canonical || PRODUCTION_URL} />
    {#each Object.entries(links) as [l, href] (l)}
      <link rel="alternate" hreflang={HTML_LANG[l as Lang]} href={PRODUCTION_URL + (href === '/' ? '' : href)} />
    {/each}
    {#if links.en}
      <link rel="alternate" hreflang="x-default" href={PRODUCTION_URL + (links.en === '/' ? '' : links.en)} />
    {/if}
  {/if}
  <meta property="og:title" content={fullTitle} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={canonical || PRODUCTION_URL} />
  <meta property="og:site_name" content={SITE_NAME} />
  <meta property="og:locale" content={OG_LOCALE[lang]} />
  <meta property="og:type" content="article" />
  <meta property="og:image" content={ogImage} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={fullTitle} />
  {#if date}<meta property="article:published_time" content={date} />{/if}
  <meta property="article:author" content={AUTHOR_NAME} />
  {#each tags as tag (tag)}<meta property="article:tag" content={tag} />{/each}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={fullTitle} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={ogImage} />
</svelte:head>
