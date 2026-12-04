<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title?: string;
    /** bullet copy, 18/26 */
    bullets?: string[];
    media?: Snippet;
    /** free content in the text column (after the bullets) */
    children?: Snippet;
    action?: Snippet;
    quote?: Snippet;
    /** media on the right instead of the left */
    reverse?: boolean;
    /** single full-width column (tool UI, post body) */
    wide?: boolean;
    id?: string;
  }

  let { title, bullets = [], media, children, action, quote, reverse = false, wide = false, id }: Props = $props();
</script>

<section class="panel" {id}>
  <div class="inner" class:reverse class:wide>
    {#if media && !wide}
      <div class="media">{@render media()}</div>
    {/if}
    <div class="text">
      {#if title}<h3 class="t-h3">{title}</h3>{/if}
      {#if bullets.length}
        <ul class="bullets">
          {#each bullets as bullet (bullet)}<li class="t-lead">{bullet}</li>{/each}
        </ul>
      {/if}
      {@render children?.()}
      {#if action}<div class="action">{@render action()}</div>{/if}
    </div>
  </div>
  {#if quote}
    <div class="quote t-small">{@render quote()}</div>
  {/if}
</section>

<style>
  .panel {
    border-radius: var(--r-panel);
    background: var(--grad-panel);
    padding: 10px 10px 32px;
    border: 1px solid var(--divider);
  }

  .inner {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    align-items: center;
    gap: 48px;
  }

  .inner.reverse .media {
    order: 2;
  }

  .inner.wide {
    grid-template-columns: minmax(0, 1fr);
  }

  .media {
    overflow: hidden;
    border-radius: var(--r-tile);
  }

  .text {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 22px 32px 0 0;
  }

  .inner.reverse .text {
    padding: 22px 0 0 32px;
  }

  .inner.wide .text {
    padding: 22px 22px 0;
  }

  .bullets {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin: 0;
    padding-left: 20px;
  }

  .bullets li::marker {
    color: var(--primary-accent);
  }

  .action {
    margin-top: 8px;
  }

  .quote {
    margin: 32px 32px 0;
    padding-top: 24px;
    border-top: 1px dashed var(--border);
    text-align: center;
  }

  @media (max-width: 903.9px) {
    .inner,
    .inner.reverse {
      grid-template-columns: minmax(0, 1fr);
      gap: 16px;
    }
    .inner.reverse .media {
      order: 0;
    }
    .text,
    .inner.reverse .text,
    .inner.wide .text {
      padding: 12px 14px 0;
    }
    .quote {
      margin: 24px 14px 0;
    }
  }
</style>
