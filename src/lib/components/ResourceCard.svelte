<script lang="ts">
  import type { Snippet } from 'svelte';

  import Icon from '#lib/components/Icon.svelte';

  interface Props {
    title: string;
    href: string;
    description?: string;
    tag?: string;
    meta?: string;
    /** image or illustration on top */
    media?: Snippet;
    external?: boolean;
  }

  let { title, href, description, tag, meta, media, external = false }: Props = $props();
</script>

<article class="card">
  {#if media}<div class="media">{@render media()}</div>{/if}
  <div class="body">
    {#if tag || meta}
      <div class="top">
        {#if tag}<span class="chip">{tag}</span>{/if}
        {#if meta}<span class="t-caption meta">{meta}</span>{/if}
      </div>
    {/if}
    <h3 class="title">
      <a class="stretched" {href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>{title}</a>
    </h3>
    {#if description}<p class="t-small desc">{description}</p>{/if}
    <span class="arrow" aria-hidden="true"><Icon name={external ? 'arrow-up-right' : 'arrow-right'} size={18} /></span>
  </div>
</article>

<style>
  .card {
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    border-radius: var(--r-card);
    background: var(--surface);
    box-shadow: var(--shadow-card);
    border: 1px solid var(--divider);
  }

  .card:has(a:focus-visible) {
    box-shadow: var(--focus);
  }

  .title a:focus-visible {
    box-shadow: none;
  }

  .media {
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: var(--surface-2);
  }

  .media :global(img) {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 8px;
    padding: 20px 20px 24px;
  }

  .top {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .meta {
    color: var(--text-2);
  }

  .title {
    font-size: 18px;
    line-height: 24px;
    font-weight: 600;
    color: var(--text);
  }

  .title a {
    color: inherit;
  }

  .desc {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .arrow {
    margin-top: auto;
    padding-top: 8px;
    color: var(--primary-text);
    transition: transform var(--ease-out);
  }

  .card:hover .arrow {
    transform: translateX(4px);
  }
</style>
