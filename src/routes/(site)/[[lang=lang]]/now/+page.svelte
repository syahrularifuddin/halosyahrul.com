<script lang="ts">
  import { formatLongDate } from '#lib/blog/format.ts';
  import FeaturePanel from '#lib/components/FeaturePanel.svelte';
  import PageHead from '#lib/components/PageHead.svelte';
  import Prose from '#lib/components/pages/Prose.svelte';
  import RelatedTiles from '#lib/components/pages/RelatedTiles.svelte';
  import ShareRow from '#lib/components/pages/ShareRow.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import { NOW } from '#lib/data/locales.ts';
  import { pickLocale } from '#lib/i18n.ts';
  import { PRODUCTION_URL } from '#lib/site.ts';

  let { data } = $props();

  const lang = $derived(data.lang);
  const t = $derived(pickLocale(NOW, lang));
  const title = $derived(data.meta.title ?? 'Now');
  const description = $derived(data.meta.description ?? '');
</script>

<Seo {title} {description} keywords={data.meta.keywords} tags={data.meta.tags} date={data.meta.date} {lang} path="/now" />

<PageHead {title} {description}>
  {#if data.meta.date}
    <p class="t-small">{t.lastUpdated}: <time datetime={data.meta.date}>{formatLongDate(data.meta.date)}</time></p>
  {/if}
  {#if data.meta.currently}
    <p class="currently"><span class="dot" aria-hidden="true"></span><span><strong>{t.currentlyLabel}:</strong> {data.meta.currently}</span></p>
  {/if}
</PageHead>

<div class="container body">
  <FeaturePanel wide>
    <div class="card"><Prose html={data.html} sectioned /></div>
  </FeaturePanel>
  <ShareRow {lang} url={`${PRODUCTION_URL}/now`} {title} {description} />
  <RelatedTiles {lang} current="/now" />
</div>

<style>
  .currently {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    gap: 10px;
    margin-top: 8px;
    padding: 10px 16px;
    border-radius: var(--r-pill);
    background: var(--surface);
    border: 1px solid var(--divider);
    font-size: 15px;
    line-height: 22px;
  }

  .currently strong {
    font-weight: 600;
  }

  .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--primary-accent);
    box-shadow: 0 0 0 4px var(--primary-tint);
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 56px;
    padding-block: 24px 80px;
  }

  .card {
    padding: 32px;
    border-radius: var(--r-tile);
    background: var(--surface);
    box-shadow: var(--shadow-card);
  }

  @media (max-width: 599.9px) {
    .body {
      gap: 40px;
      padding-bottom: 40px;
    }
    .card {
      padding: 20px;
    }
  }
</style>
