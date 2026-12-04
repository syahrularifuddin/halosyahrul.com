<script lang="ts">
  import type { Snippet } from 'svelte';

  import PageHead from '#lib/components/PageHead.svelte';
  import { DOCS_LOCALES, DOCS_PAGES, type DocsPageKey } from '#lib/docs/pages.ts';
  import { type Lang, localizePath, pickLocale } from '#lib/i18n.ts';

  interface Props {
    lang: Lang;
    active: DocsPageKey;
    title: string;
    description: string;
    children: Snippet;
  }

  let { lang, active, title, description, children }: Props = $props();

  const labels = $derived(pickLocale(DOCS_LOCALES, lang));
</script>

<PageHead eyebrow={labels.eyebrow} {title} {description}>
  <nav aria-label={labels.navLabel} class="tabs">
    <ul role="list">
      {#each DOCS_PAGES as item (item.key)}
        <li>
          <a href={localizePath(item.href, lang)} aria-current={item.key === active ? 'page' : undefined}>{labels[item.key]}</a>
        </li>
      {/each}
    </ul>
  </nav>
</PageHead>

<div class="container body">
  {@render children()}
</div>

<style>
  .tabs {
    margin-top: 12px;
    overflow-x: auto;
  }

  .tabs ul {
    display: flex;
    gap: 8px;
    width: max-content;
    margin: 0;
    padding: 4px;
  }

  .tabs a {
    display: block;
    padding: 6px 16px;
    border: 1px solid var(--border);
    border-radius: var(--r-pill);
    background: var(--surface);
    font-size: 14px;
    line-height: 22px;
    font-weight: 500;
    color: var(--text);
    white-space: nowrap;
    transition: border-color var(--ease-in), color var(--ease-in);
  }

  .tabs a:hover {
    border-color: var(--primary-text);
    color: var(--primary-text);
  }

  .tabs a[aria-current='page'] {
    border-color: var(--primary);
    background: var(--primary);
    color: #fff;
  }

  .tabs a:focus-visible {
    border-radius: var(--r-pill);
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 56px;
    padding-top: 24px;
    padding-bottom: 80px;
  }

  @media (max-width: 599.9px) {
    .body {
      gap: 40px;
      padding-bottom: 48px;
    }
  }
</style>
