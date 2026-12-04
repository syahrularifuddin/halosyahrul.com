<script lang="ts">
  import { page } from '$app/state';

  import CommandPalette from '#lib/components/CommandPalette.svelte';
  import Footer from '#lib/components/Footer.svelte';
  import Header from '#lib/components/Header.svelte';
  import TopLoader from '#lib/components/TopLoader.svelte';
  import { HTML_LANG, langFromPath } from '#lib/i18n.ts';

  let { children } = $props();

  const lang = $derived(langFromPath(page.url.pathname));
  const skip = $derived(lang === 'id' ? 'Langsung ke konten' : 'Skip to content');

  // prerendered HTML has the right lang; keep it right across client-side navigation
  $effect(() => {
    document.documentElement.lang = HTML_LANG[lang];
  });
</script>

<div id="top" class="site">
  <TopLoader />
  <a class="skip-link" href="#main">{skip}</a>
  <Header />
  <main id="main" tabindex="-1">
    {@render children()}
  </main>
  <Footer />
  <CommandPalette />
</div>

<style>
  .site {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }

  main {
    flex: 1;
    outline: none;
  }
</style>
