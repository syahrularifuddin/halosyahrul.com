<script lang="ts">
  import Icon from '#lib/components/Icon.svelte';
  import type { IconName } from '#lib/icons.ts';

  interface Props {
    title: string;
    description?: string;
    icon?: IconName;
    href?: string;
  }

  let { title, description, icon, href }: Props = $props();
</script>

<div class="tile" class:link={href}>
  {#if icon}<span class="icon"><Icon name={icon} size={20} /></span>{/if}
  <h3 class="title">
    {#if href}<a class="stretched" {href}>{title}</a>{:else}{title}{/if}
  </h3>
  {#if description}<p class="t-small">{description}</p>{/if}
</div>

<style>
  .tile {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 8px;
    height: 100%;
    padding: 20px 20px 30px;
    border-radius: var(--r-card);
    background: var(--surface-tile);
    border: 2px solid var(--surface);
    transition: box-shadow var(--ease-out);
  }

  .tile.link:hover {
    box-shadow: var(--shadow-card);
  }

  .icon {
    display: inline-grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: var(--primary-tint);
    color: var(--primary-text);
  }

  .title {
    margin-top: 4px;
    font-size: 16px;
    line-height: 24px;
    font-weight: 600;
    color: var(--text);
  }

  .title a {
    color: inherit;
  }

  .title a:focus-visible {
    box-shadow: none;
  }

  .tile:has(a:focus-visible) {
    box-shadow: var(--focus);
  }
</style>
