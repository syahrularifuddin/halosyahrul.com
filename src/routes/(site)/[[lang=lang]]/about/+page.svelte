<script lang="ts">
  import githubIcon from '#lib/brand/github.svg?raw';
  import FeaturePanel from '#lib/components/FeaturePanel.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import PageHead from '#lib/components/PageHead.svelte';
  import Prose from '#lib/components/pages/Prose.svelte';
  import RelatedTiles from '#lib/components/pages/RelatedTiles.svelte';
  import ShareRow from '#lib/components/pages/ShareRow.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import { AUTHOR_EMAIL, AUTHOR_GITHUB, AUTHOR_LINKEDIN, AUTHOR_NAME, PRODUCTION_URL } from '#lib/site.ts';

  let { data } = $props();

  const lang = $derived(data.lang);
  const title = $derived(data.meta.title ?? 'About');
  const description = $derived(data.meta.description ?? '');
</script>

<Seo title={`About ${AUTHOR_NAME}`} {description} keywords={data.meta.keywords} tags={data.meta.tags} date={data.meta.date} {lang} path="/about" />

<PageHead eyebrow={AUTHOR_NAME} {title} {description}>
  <div class="actions">
    <a class="btn btn-primary" href="/resume" target="_blank" rel="noopener noreferrer"><Icon name="file-text" />Resume</a>
    <a class="btn btn-outline" href={`https://github.com/${AUTHOR_GITHUB}`} target="_blank" rel="noopener noreferrer">
      <span class="brand" aria-hidden="true">{@html githubIcon}</span>GitHub
    </a>
    {#if AUTHOR_LINKEDIN}
      <a class="btn btn-outline" href={`https://linkedin.com/in/${AUTHOR_LINKEDIN}`} target="_blank" rel="noopener noreferrer"><Icon name="briefcase" />LinkedIn</a>
    {/if}
    {#if AUTHOR_EMAIL}
      <a class="btn btn-outline" href={`mailto:${AUTHOR_EMAIL}`}><Icon name="mail" />Email</a>
    {/if}
  </div>
</PageHead>

<div class="container body">
  <FeaturePanel wide>
    <div class="card">
      <img class="avatar" src="/media/authors/avatar.png" alt={AUTHOR_NAME} width="240" height="240" loading="eager" fetchpriority="high" />
      <Prose html={data.html} />
    </div>
  </FeaturePanel>
  <ShareRow {lang} url={`${PRODUCTION_URL}/about`} title={`About ${AUTHOR_NAME}`} {description} />
  <RelatedTiles {lang} current="/about" />
</div>

<style>
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 8px;
  }

  .brand {
    display: inline-flex;
  }

  .brand :global(svg) {
    width: 16px;
    height: 16px;
    fill: currentColor;
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 56px;
    padding-block: 24px 80px;
  }

  .card {
    display: grid;
    grid-template-columns: 240px minmax(0, 1fr);
    align-items: start;
    gap: 40px;
    padding: 32px;
    border-radius: var(--r-tile);
    background: var(--surface);
    box-shadow: var(--shadow-card);
  }

  .avatar {
    width: 240px;
    height: 240px;
    border-radius: 44px;
    object-fit: cover;
  }

  @media (max-width: 903.9px) {
    .card {
      grid-template-columns: minmax(0, 1fr);
      gap: 24px;
    }
    .avatar {
      width: 132px;
      height: 132px;
      border-radius: 32px;
    }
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
