<script lang="ts">
  import type { Snippet } from 'svelte';

  import Icon from '#lib/components/Icon.svelte';
  import type { IconName } from '#lib/icons.ts';

  interface Props {
    title: string;
    description?: string;
    href?: string;
    icon?: IconName;
    external?: boolean;
    /** extra links or chips at the bottom (kept above the stretched link) */
    footer?: Snippet;
  }

  let { title, description, href, icon, external = false, footer }: Props = $props();
</script>

<div class="tile">
  <div class="head">
    {#if icon}<span class="icon"><Icon name={icon} size={20} /></span>{/if}
    <h3 class="title">
      {#if href}
        <a class="stretched" {href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>{title}</a>
      {:else}
        {title}
      {/if}
    </h3>
  </div>
  {#if description}<p class="desc">{description}</p>{/if}
  {#if footer}<div class="footer">{@render footer()}</div>{/if}
</div>

<style>
  .tile {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-height: 168px;
    height: 100%;
    padding: 20px;
    border-radius: var(--r-tile);
    background: var(--surface);
    transition: box-shadow var(--ease-out), transform var(--ease-out);
  }

  .tile:hover {
    box-shadow: var(--shadow-card);
  }

  .tile:has(.stretched:focus-visible) {
    box-shadow: var(--focus);
  }

  .title a:focus-visible {
    box-shadow: none;
  }

  .head {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .icon {
    display: inline-grid;
    place-items: center;
    flex: none;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: var(--primary-tint);
    color: var(--primary-text);
  }

  .title {
    font-size: 18px;
    line-height: 26px;
    font-weight: 700;
    color: var(--text);
  }

  .title a {
    color: inherit;
  }

  .desc {
    font-size: 14px;
    line-height: 22px;
    color: var(--text-2);
  }

  .footer {
    position: relative;
    z-index: 1;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: auto;
    padding-top: 8px;
  }
</style>
