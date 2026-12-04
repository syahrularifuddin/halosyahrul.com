<script lang="ts">
  import type { Snippet } from 'svelte';

  import FeaturePanel from '#lib/components/FeaturePanel.svelte';

  interface Props {
    title: string;
    description?: string;
    id?: string;
    children: Snippet;
  }

  let { title, description, id, children }: Props = $props();
</script>

<!-- One titled block of a docs page: h2 + description, content on white cards inside a FeaturePanel. -->
<section class="docs-section" {id} aria-labelledby={id ? `${id}-title` : undefined}>
  <div class="head">
    <h2 class="t-h2" id={id ? `${id}-title` : undefined}>{title}</h2>
    {#if description}<p class="t-body">{description}</p>{/if}
  </div>
  <FeaturePanel wide>{@render children()}</FeaturePanel>
</section>

<style>
  .head {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 760px;
    margin-bottom: 20px;
  }

  .docs-section :global(.doc-card) {
    min-width: 0;
    padding: 20px;
    border-radius: var(--r-card);
    background: var(--surface);
    border: 1px solid var(--divider);
  }

  .docs-section :global(.doc-grid) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--grid-gap);
    margin: 0;
    padding: 0;
  }

  .docs-section :global(.mono) {
    font-family: var(--font-mono);
    font-size: 13px;
    line-height: 20px;
  }

  @media (max-width: 903.9px) {
    .docs-section :global(.doc-grid) {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media (max-width: 599.9px) {
    .docs-section :global(.doc-card) {
      padding: 16px;
    }
  }
</style>
