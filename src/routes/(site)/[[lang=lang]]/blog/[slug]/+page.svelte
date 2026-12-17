<script lang="ts">
  import '#lib/styles/prose.css';

  import { formatLongDate } from '#lib/blog/format.ts';
  import { BLOG_CONTENT } from '#lib/blog/locales.ts';
  import PostBody from '#lib/components/blog/PostBody.svelte';
  import ReadingProgress from '#lib/components/blog/ReadingProgress.svelte';
  import SeriesNav from '#lib/components/blog/SeriesNav.svelte';
  import Share from '#lib/components/blog/Share.svelte';
  import Toc from '#lib/components/blog/Toc.svelte';
  import FeaturePanel from '#lib/components/FeaturePanel.svelte';
  import PageHead from '#lib/components/PageHead.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import SmallTile from '#lib/components/SmallTile.svelte';
  import { HTML_LANG, type Lang, localizePath, pickLocale } from '#lib/i18n.ts';
  import { AUTHOR_NAME, PRODUCTION_URL } from '#lib/site.ts';

  let { data } = $props();

  const meta = $derived(data.post.meta);
  const t = $derived(pickLocale(BLOG_CONTENT, data.lang));
  const hasToc = $derived(data.post.toc.length >= 2);
  const alternates = $derived(
    Object.fromEntries(Object.entries(data.slugs).map(([l, slug]) => [l, localizePath(`/blog/${slug}`, l as Lang)]))
  );
  const ogImage = $derived(`${PRODUCTION_URL}/${data.lang}/blog/${meta.slugOriginal}/og.png`);
  const url = $derived(PRODUCTION_URL + localizePath(`/blog/${meta.slugOriginal}`, data.lang));
  // schema.org BlogPosting for rich results; `<` escaped so the JSON cannot close the script tag
  const jsonLd = $derived(
    JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: meta.title,
      description: meta.description,
      datePublished: meta.date,
      inLanguage: HTML_LANG[data.lang],
      url,
      mainEntityOfPage: url,
      image: ogImage,
      keywords: meta.tags.join(', '),
      author: { '@type': 'Person', name: AUTHOR_NAME, url: PRODUCTION_URL }
    }).replace(/</g, '\\u003c')
  );
</script>

<svelte:head>
  {@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<Seo
  title={meta.title}
  description={meta.description}
  lang={data.lang}
  path="/blog/{meta.slugOriginal}"
  {alternates}
  image={ogImage}
  date={meta.date}
  tags={meta.tags}
  keywords={meta.keywords}
/>

<ReadingProgress targetId="post-body" />

<PageHead title={meta.title} eyebrow="{formatLongDate(meta.date)} • {meta.readTime.text}" description={meta.description}>
  {#if meta.image}
    <img class="cover" src={meta.image} alt="" width="1200" height="675" decoding="async" />
  {/if}
</PageHead>

<div class="container layout" class:has-toc={hasToc}>
  <FeaturePanel wide>
    <article class="card">
      <SeriesNav current={meta} parts={data.seriesParts} lang={data.lang} labels={t} />
      <PostBody html={data.post.html} />
    </article>
  </FeaturePanel>
  {#if hasToc}
    <aside class="toc">
      <Toc items={data.post.toc} title={t.toc} />
    </aside>
  {/if}
</div>

<div class="container">
  <Share path="{data.lang}/blog/{meta.slugOriginal}" title={meta.title} description={meta.description} tags={meta.tags} lang={data.lang} />
</div>

{#if data.related.length}
  <section class="section related" aria-labelledby="related-title">
    <div class="container">
      <h2 class="t-h2 section-head" id="related-title">{t.related}</h2>
      <ul class="grid-4" role="list">
        {#each data.related as post (post.slugOriginal)}
          <li>
            <SmallTile title={post.title} description={post.description} icon="pen-tool" href={localizePath(`/blog/${post.slugOriginal}`, data.lang)} />
          </li>
        {/each}
      </ul>
    </div>
  </section>
{:else}
  <div class="spacer"></div>
{/if}

<style>
  .cover {
    width: 100%;
    max-width: 880px;
    aspect-ratio: 16 / 9;
    margin-top: 12px;
    object-fit: cover;
    border-radius: var(--r-panel);
    background: var(--surface-2);
  }

  .layout {
    max-width: calc(840px + 2 * var(--gutter));
    padding-top: 8px;
  }

  .card {
    padding: 32px 40px 40px;
    border-radius: var(--r-tile);
    background: var(--surface);
    box-shadow: var(--shadow-card);
  }

  .toc {
    display: none;
  }

  @media (min-width: 1240px) {
    .layout.has-toc {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 15rem;
      align-items: start;
      gap: 20px;
      max-width: calc(var(--container) + 2 * var(--gutter));
    }

    .toc {
      position: sticky;
      top: calc(var(--nav-h) + var(--subnav-h) + 24px);
      display: block;
      max-height: calc(100vh - var(--nav-h) - var(--subnav-h) - 48px);
      overflow-y: auto;
      padding: 20px;
      border-radius: var(--r-card);
      border: 1px solid var(--divider);
      background: var(--surface);
    }
  }

  .related {
    background: var(--grad-panel);
    margin-top: 80px;
  }

  .spacer {
    height: 80px;
  }

  @media (max-width: 903.9px) {
    .card {
      padding: 24px 20px 28px;
    }
  }

  @media (max-width: 599.9px) {
    .layout {
      padding-inline: 12px;
    }
    .card {
      padding: 20px 16px 24px;
    }
    .related {
      margin-top: 56px;
    }
  }
</style>
