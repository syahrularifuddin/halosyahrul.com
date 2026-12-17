<script lang="ts">
  import '#lib/styles/prose.css';

  import { formatLongDate, shortMinutes } from '#lib/blog/format.ts';
  import { BLOG_CONTENT } from '#lib/blog/locales.ts';
  import PostBody from '#lib/components/blog/PostBody.svelte';
  import ReadingProgress from '#lib/components/blog/ReadingProgress.svelte';
  import SeriesNav from '#lib/components/blog/SeriesNav.svelte';
  import Share from '#lib/components/blog/Share.svelte';
  import Toc from '#lib/components/blog/Toc.svelte';
  import Icon from '#lib/components/Icon.svelte';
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

<header class="hero">
  <div class="container hero-inner" class:has-cover={!!meta.image}>
    <div class="hero-text">
      {#if meta.tags.length}
        <ul class="tags" role="list" aria-label={t.tagsLabel}>
          {#each meta.tags as tag (tag)}
            <li><a class="tag" href="{localizePath('/blog', data.lang)}?tag={encodeURIComponent(tag)}">{tag}</a></li>
          {/each}
        </ul>
      {/if}
      <h1 class="title">{meta.title}</h1>
      <p class="lead">{meta.description}</p>
      <p class="byline">
        <img class="avatar" src="/media/authors/avatar.png" alt="" width="40" height="40" decoding="async" />
        <span class="author">{AUTHOR_NAME}</span>
        <span class="dot" aria-hidden="true"></span>
        <time datetime={meta.date}>{formatLongDate(meta.date)}</time>
      </p>
    </div>
    {#if meta.image}
      <img class="cover" src={meta.image} alt="" width="1200" height="675" decoding="async" />
    {/if}
  </div>
</header>

<div class="container body" class:has-toc={hasToc}>
  <aside class="side">
    {#if hasToc}<Toc items={data.post.toc} title={t.toc} />{/if}
    <div class="author-card">
      <img class="avatar" src="/media/authors/avatar.png" alt="" width="48" height="48" loading="lazy" decoding="async" />
      <p class="author-hi">{t.authorHi}</p>
      <p class="author-bio">{t.authorBio}</p>
      <a class="btn btn-primary" href={localizePath('/about', data.lang)}>{t.aboutMe}</a>
    </div>
  </aside>

  <article class="article">
    <div class="meta-row">
      <span class="read-time"><Icon name="clock" size={16} />{shortMinutes(meta.readTime.minutes)} {t.minRead}</span>
      <Share compact path="{data.lang}/blog/{meta.slugOriginal}" title={meta.title} description={meta.description} tags={meta.tags} lang={data.lang} />
    </div>
    <SeriesNav current={meta} parts={data.seriesParts} lang={data.lang} labels={t} />
    <PostBody html={data.post.html} />
  </article>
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
  /* hero: tinted band, tags, title, author line; the cover sits on the right when there is one */
  .hero {
    padding: 56px 0 48px;
    background: var(--surface-hero);
  }

  .hero-inner {
    display: grid;
    gap: 32px;
    align-items: center;
  }

  .hero-text {
    display: flex;
    flex-direction: column;
    gap: 16px;
    max-width: 760px;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
  }

  .tag {
    display: inline-block;
    padding: 2px 10px;
    border-radius: var(--r-tag);
    background: var(--primary-tint);
    font-size: 13px;
    line-height: 20px;
    font-weight: 500;
    color: var(--primary-text);
    transition: background-color var(--ease-in);
  }

  .tag:hover {
    background: var(--surface);
  }

  .title {
    margin: 0;
    font-size: 40px;
    line-height: 48px;
    font-weight: 700;
    letter-spacing: -0.01em;
    color: var(--text-strong);
    text-wrap: balance;
  }

  .lead {
    margin: 0;
    font-size: 18px;
    line-height: 28px;
    color: var(--text-2);
  }

  .byline {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 8px 0 0;
    font-size: 14px;
    line-height: 22px;
    color: var(--text-2);
  }

  .avatar {
    width: 40px;
    height: 40px;
    flex: none;
    border-radius: 50%;
    object-fit: cover;
    background: var(--surface);
  }

  .author {
    font-weight: 600;
    color: var(--text);
  }

  .dot {
    width: 3px;
    height: 3px;
    border-radius: 50%;
    background: currentColor;
  }

  .cover {
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
    border-radius: var(--r-tile);
    background: var(--surface-2);
  }

  @media (min-width: 904px) {
    .hero-inner.has-cover {
      grid-template-columns: minmax(0, 1fr) minmax(0, 440px);
      gap: 48px;
    }
  }

  /* body: one centred reading column; from 1120px the table of contents and author card sit on the left */
  .body {
    display: grid;
    grid-template-columns: minmax(0, 752px);
    justify-content: center;
    padding-top: 40px;
  }

  .side {
    display: none;
  }

  .meta-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 16px;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--divider);
  }

  .read-time {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    line-height: 22px;
    color: var(--text-2);
  }

  @media (min-width: 1120px) {
    .body {
      grid-template-columns: 264px minmax(0, 752px);
      gap: 64px;
    }

    .side {
      position: sticky;
      top: calc(var(--nav-h) + var(--subnav-h) + 24px);
      display: flex;
      flex-direction: column;
      gap: 24px;
      max-height: calc(100vh - var(--nav-h) - var(--subnav-h) - 48px);
      overflow-y: auto;
      align-self: start;
    }
  }

  .author-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 20px;
    border-radius: var(--r-card);
    background: var(--surface-hero);
  }

  .author-card .avatar {
    width: 48px;
    height: 48px;
  }

  .author-hi {
    margin: 4px 0 0;
    font-size: 16px;
    line-height: 24px;
    font-weight: 700;
    color: var(--text-strong);
  }

  .author-bio {
    margin: 0 0 8px;
    font-size: 14px;
    line-height: 22px;
    color: var(--text-2);
  }

  .related {
    background: var(--grad-panel);
    margin-top: 80px;
  }

  .spacer {
    height: 80px;
  }

  @media (max-width: 599.9px) {
    .hero {
      padding: 32px 0 28px;
    }

    .title {
      font-size: 28px;
      line-height: 36px;
    }

    .lead {
      font-size: 16px;
      line-height: 24px;
    }

    .body {
      padding-top: 24px;
    }

    .related {
      margin-top: 56px;
    }
  }
</style>
