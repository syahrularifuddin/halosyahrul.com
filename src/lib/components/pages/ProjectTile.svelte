<script lang="ts">
  import Icon from '#lib/components/Icon.svelte';
  import ProductTile from '#lib/components/ProductTile.svelte';
  import { PROJECT_TILE } from '#lib/data/locales.ts';
  import { displayHost, type Project } from '#lib/data/projects.ts';
  import type { Lang } from '#lib/i18n.ts';

  let { project, lang }: { project: Project; lang: Lang } = $props();
</script>

<ProductTile title={project.title[lang]} description={project.summary[lang]}>
  {#snippet footer()}
    <p class="t-caption tag">{project.tag}</p>
    <ul class="chips" role="list">
      {#each project.chips as chip (chip)}<li class="chip">{chip}</li>{/each}
    </ul>
    <p class="links">
      {#if project.liveUrl}
        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" title={displayHost(project.liveUrl)}>
          {PROJECT_TILE.live[lang]}<Icon name="arrow-up-right" size={14} />
        </a>
      {/if}
      {#if project.sourceUrl}
        <a href={project.sourceUrl} target="_blank" rel="noopener noreferrer" title={displayHost(project.sourceUrl)}>
          {PROJECT_TILE.source[lang]}<Icon name="arrow-up-right" size={14} />
        </a>
      {/if}
    </p>
  {/snippet}
</ProductTile>

<style>
  .tag {
    width: 100%;
    font-family: var(--font-mono);
    color: var(--text-2);
    overflow-wrap: anywhere;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    width: 100%;
    margin: 0;
    padding: 0;
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    width: 100%;
    margin-top: 4px;
    font-size: 14px;
    line-height: 22px;
    font-weight: 500;
  }

  .links a {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }

  .links a:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
