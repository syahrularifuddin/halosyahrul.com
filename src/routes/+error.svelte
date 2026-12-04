<script lang="ts">
  import { page } from '$app/state';

  import Hero from '#lib/components/Hero.svelte';
  import { NOT_FOUND } from '#lib/data/locales.ts';
  import { langFromPath, localizePath, pickLocale } from '#lib/i18n.ts';
  import { SITE_NAME } from '#lib/site.ts';

  // Only reached on a client-side navigation that fails; unknown URLs on first load get /404.html.
  const lang = $derived(langFromPath(page.url.pathname));
  const t = $derived(pickLocale(NOT_FOUND, lang));
  const notFound = $derived(page.status === 404);
</script>

<svelte:head><title>{notFound ? t.title : page.status} | {SITE_NAME}</title></svelte:head>

<main id="main">
  <Hero eyebrow={String(page.status)}>
    {#snippet title()}{notFound ? t.title : (page.error?.message ?? 'Error')}{/snippet}
    {#snippet body()}{#if notFound}<p>{t.line}</p>{/if}{/snippet}
    {#snippet actions()}<a class="btn btn-primary btn-lg" href={localizePath('/', lang)}>{t.button}</a>{/snippet}
  </Hero>
</main>
