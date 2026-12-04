<script lang="ts">
  import SmallTile from '#lib/components/SmallTile.svelte';
  import { RELATED, RELATED_TITLE } from '#lib/data/locales.ts';
  import { type Lang, localizePath } from '#lib/i18n.ts';

  /** `current` is the language-neutral path of this page; it is left out */
  let { lang, current }: { lang: Lang; current: string } = $props();
</script>

<section aria-labelledby="related-title">
  <h2 class="t-h3" id="related-title">{RELATED_TITLE[lang]}</h2>
  <ul class="grid-3">
    {#each RELATED.filter((item) => item.href !== current) as item (item.href)}
      <li><SmallTile title={item.label} description={item.description[lang]} icon={item.icon} href={localizePath(item.href, lang)} /></li>
    {/each}
  </ul>
</section>

<style>
  h2 {
    margin-bottom: 16px;
  }
</style>
