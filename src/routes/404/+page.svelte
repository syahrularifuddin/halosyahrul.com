<script lang="ts">
  import { onMount } from 'svelte';

  import { formatLongDate } from '#lib/blog/format.ts';
  import Hero from '#lib/components/Hero.svelte';
  import ResourceCard from '#lib/components/ResourceCard.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import { NOT_FOUND } from '#lib/data/locales.ts';
  import { HTML_LANG, type Lang, langFromPath, localizePath, pickLocale } from '#lib/i18n.ts';
  import { SITE_NAME } from '#lib/site.ts';

  let { data } = $props();

  // Built once as /404.html and served for any unmatched path: English until the URL says otherwise.
  let lang = $state<Lang>('en');
  const t = $derived(pickLocale(NOT_FOUND, lang));
  const posts = $derived(data.posts[lang]);

  onMount(() => {
    lang = langFromPath(location.pathname);
    document.documentElement.lang = HTML_LANG[lang];
  });
</script>

<Seo title={SITE_NAME} lang="en" path="/404" alternates={null} noindex />

<main id="main">
  <Hero eyebrow="404">
    {#snippet title()}{t.title}{/snippet}
    {#snippet body()}<p>{t.line}</p>{/snippet}
    {#snippet actions()}<a class="btn btn-primary btn-lg" href={localizePath('/', lang)}>{t.button}</a>{/snippet}
    {#snippet media()}<p class="big" aria-hidden="true">404</p>{/snippet}
  </Hero>

  {#if posts.length}
    <section class="section container" aria-labelledby="latest-title">
      <h2 class="t-h3" id="latest-title">{t.latest}</h2>
      <ul class="grid-3">
        {#each posts as post (post.slug)}
          <li>
            <ResourceCard title={post.title} href={localizePath(`/blog/${post.slug}`, lang)} meta={`${formatLongDate(post.date)} · ${post.readTime}`} />
          </li>
        {/each}
      </ul>
    </section>
  {/if}
</main>

<style>
  .big {
    display: grid;
    place-items: center;
    height: 100%;
    min-height: 330px;
    font-size: 160px;
    line-height: 1;
    font-weight: 700;
    letter-spacing: -0.04em;
    color: var(--primary-accent);
  }

  h2 {
    margin-bottom: 16px;
  }

  @media (max-width: 903.9px) {
    .big {
      min-height: 180px;
      font-size: 112px;
    }
  }
</style>
