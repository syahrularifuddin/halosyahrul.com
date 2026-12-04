<script lang="ts">
  import { page } from '$app/state';

  import Icon from '#lib/components/Icon.svelte';
  import { LANGUAGE_FLAG, LANGUAGE_LABEL, type Lang, localizePath, LOCALES } from '#lib/i18n.ts';
  import { postSlugs } from '#lib/state.svelte.ts';

  interface Props {
    lang: Lang;
    /** render both options as a row (mobile sheet) instead of a dropdown */
    inline?: boolean;
  }

  let { lang, inline = false }: Props = $props();

  let open = $state(false);
  let root: HTMLElement | undefined = $state();

  /** On a post: the front-matter slug of each language (missing ones skipped); elsewhere the same path. */
  const options = $derived(
    LOCALES.flatMap((l) => {
      const slugs = postSlugs();
      if (slugs) {
        const slug = slugs[l];
        return slug ? [{ lang: l, href: localizePath(`/blog/${slug}`, l) }] : [];
      }
      return [{ lang: l, href: localizePath(page.url.pathname, l) }];
    })
  );
  const disabled = $derived(options.length < 2);
  const label = $derived(disabled ? `${lang.toUpperCase()} only` : 'Change language');

  $effect(() => {
    void page.url.pathname;
    open = false;
  });

  function onDocumentDown(event: MouseEvent) {
    if (open && root && !root.contains(event.target as Node)) open = false;
  }
</script>

<svelte:document onmousedown={onDocumentDown} />

{#if inline}
  <div class="inline" role="group" aria-label={label}>
    {#each options as option (option.lang)}
      <a href={option.href} hreflang={option.lang} aria-current={option.lang === lang ? 'true' : undefined}>
        <span aria-hidden="true">{LANGUAGE_FLAG[option.lang]}</span>
        {option.lang.toUpperCase()}
      </a>
    {/each}
  </div>
{:else}
  <div class="menu" bind:this={root}>
    <button
      class="trigger"
      type="button"
      aria-label={label}
      aria-haspopup="true"
      aria-expanded={open}
      {disabled}
      onclick={() => (open = !open)}
      onkeydown={(e) => e.key === 'Escape' && (open = false)}
    >
      <Icon name="languages" size={16} />
      {lang.toUpperCase()}
      <span class="chev" class:up={open}><Icon name="chevron-down" size={14} /></span>
    </button>
    {#if open}
      <ul class="panel" role="list">
        {#each options as option (option.lang)}
          <li>
            <a
              href={option.href}
              hreflang={option.lang}
              class:current={option.lang === lang}
              aria-current={option.lang === lang ? 'true' : undefined}
              onkeydown={(e) => e.key === 'Escape' && (open = false)}
            >
              <span aria-hidden="true">{LANGUAGE_FLAG[option.lang]}</span>
              <span class="name">{option.lang.toUpperCase()}</span>
              <span class="desc">{LANGUAGE_LABEL[option.lang]}</span>
            </a>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
{/if}

<style>
  .menu {
    position: relative;
  }

  .trigger {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 40px;
    padding: 0 4px;
    border: 0;
    background: none;
    font-size: 14px;
    font-weight: 500;
    color: var(--text);
  }

  .trigger:disabled {
    cursor: default;
    opacity: 0.6;
  }

  .chev {
    display: inline-flex;
    transition: transform var(--ease-line);
  }

  .chev.up {
    transform: rotate(180deg);
  }

  /* Dropdown panel measured from the reference mega menu. */
  .panel {
    position: absolute;
    top: calc(100% + 12px);
    right: 0;
    z-index: 60;
    min-width: 220px;
    margin: 0;
    padding: 8px;
    border-radius: var(--r-card);
    background: var(--grad-menu), var(--surface);
    box-shadow: var(--shadow-menu), 0 0 0 1px var(--divider);
  }

  .panel a {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: 8px;
    padding: 8px;
    border-radius: var(--r-chip);
    color: var(--text);
  }

  .panel a:hover {
    background: var(--menu-hover);
  }

  .panel a.current {
    pointer-events: none;
    background: var(--primary-tint);
    color: var(--primary-text);
  }

  .name {
    font-size: 14px;
    line-height: 22px;
    font-weight: 500;
  }

  .desc {
    grid-column: 2;
    font-size: 12px;
    line-height: 16px;
    color: var(--text-2);
  }

  .inline {
    display: flex;
    gap: 8px;
  }

  .inline a {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 14px;
    border: 1px solid var(--border);
    border-radius: var(--r-pill);
    font-size: 14px;
    font-weight: 500;
    color: var(--text);
  }

  .inline a[aria-current] {
    border-color: var(--primary-text);
    color: var(--primary-text);
  }
</style>
