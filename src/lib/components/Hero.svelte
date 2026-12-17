<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    eyebrow?: string;
    title: Snippet;
    body?: Snippet;
    actions?: Snippet;
    media?: Snippet;
    /** one-row strip below the hero */
    stripLabel?: string;
    strip?: Snippet;
  }

  let { eyebrow, title, body, actions, media, stripLabel, strip }: Props = $props();
</script>

<section class="hero">
  <div class="container grid" class:no-media={!media}>
    <div class="text">
      {#if eyebrow}<p class="t-eyebrow">{eyebrow}</p>{/if}
      <h1 class="t-display">{@render title()}</h1>
      {#if body}<div class="t-body body">{@render body()}</div>{/if}
      {#if actions}<div class="actions">{@render actions()}</div>{/if}
    </div>
    {#if media}
      <div class="media">{@render media()}</div>
    {/if}
  </div>
  {#if strip}
    <div class="container strip">
      {#if stripLabel}<p class="strip-label">{stripLabel}</p>{/if}
      <div class="strip-items">{@render strip()}</div>
    </div>
  {/if}
</section>

<style>
  .hero {
    background: var(--grad-fade);
    padding: 72px 0 40px;
  }

  .grid {
    display: grid;
    grid-template-columns: minmax(0, 480px) minmax(0, 608px);
    justify-content: space-between;
    align-items: center;
    gap: 48px;
  }

  .grid.no-media {
    grid-template-columns: minmax(0, 760px);
  }

  .text {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .body {
    margin-top: 4px;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: 16px;
  }

  .media {
    min-height: 350px;
    padding: 10px;
    border-radius: var(--r-panel);
    background: var(--surface-media);
    box-shadow: var(--shadow-media);
  }

  .strip {
    display: flex;
    align-items: center;
    gap: 32px;
    margin-top: 56px;
  }

  .strip-label {
    flex: none;
    font-size: 18px;
    line-height: 26px;
    color: var(--text-2);
  }

  .strip-items {
    flex: 1;
    min-width: 0;
  }

  @media (max-width: 903.9px) {
    .grid {
      grid-template-columns: minmax(0, 1fr);
    }
    .media {
      min-height: 0;
    }
  }

  @media (max-width: 599.9px) {
    .hero {
      padding: 32px 0 24px;
    }
    .text {
      text-align: center;
      align-items: center;
    }
    .actions {
      justify-content: center;
      gap: 10px;
      margin-top: 0;
    }
    .strip {
      flex-direction: column;
      align-items: stretch;
      gap: 16px;
      margin-top: 32px;
    }
    .strip-label {
      text-align: center;
      font-size: 14px;
      line-height: 22px;
    }
  }
</style>
