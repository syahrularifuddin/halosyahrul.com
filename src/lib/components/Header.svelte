<script lang="ts">
  import { page } from '$app/state';

  import Icon from '#lib/components/Icon.svelte';
  import LanguageMenu from '#lib/components/LanguageMenu.svelte';
  import { type Lang, langFromPath, localizePath } from '#lib/i18n.ts';
  import { isActive, SECTIONS } from '#lib/nav.ts';
  import { AUTHOR_EMAIL, SITE_NAME } from '#lib/site.ts';
  import { postSlugs, ui } from '#lib/state.svelte.ts';
  import { theme } from '#lib/theme.svelte.ts';

  const lang = $derived<Lang>(langFromPath(page.url.pathname));
  const t = $derived(
    lang === 'id'
      ? { search: 'Cari (Ctrl+K)', searchShort: 'Cari', contact: 'Kontak', menu: 'Menu', theme: 'Ganti tema terang dan gelap', sections: 'Bagian situs' }
      : { search: 'Search (Ctrl+K)', searchShort: 'Search', contact: 'Contact', menu: 'Menu', theme: 'Toggle light and dark theme', sections: 'Site sections' }
  );

  let menuOpen = $state(false);

  $effect(() => {
    void page.url.pathname;
    menuOpen = false;
  });

  $effect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
  });

  // the sheet is mobile-only: close it when the window grows past the breakpoint
  $effect(() => {
    const desktop = matchMedia('(min-width: 904px)');
    const close = () => desktop.matches && (menuOpen = false);
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  });

  function openSearch() {
    menuOpen = false;
    ui.paletteOpen = true;
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (menuOpen = false)} />

<header class="header">
  <div class="bar">
    <div class="container row">
      <div class="start">
      {#if postSlugs()}
        <button class="icon-btn back" type="button" aria-label="Back" onclick={() => history.back()}>
          <Icon name="arrow-left" size={20} />
        </button>
      {/if}
      <a class="brand" href={localizePath('/', lang)}>
        <img src="/android-chrome-192x192.png" alt="" width="24" height="24" />
        <span>{SITE_NAME}</span>
      </a>
      </div>

      <div class="actions desktop">
        <LanguageMenu {lang} />
        <button class="icon-btn" type="button" aria-label={t.theme} title={t.theme} onclick={() => theme.toggle()}>
          <span class="sun"><Icon name="sun" size={18} /></span>
          <span class="moon"><Icon name="moon" size={18} /></span>
        </button>
        <button class="btn btn-outline" type="button" aria-label={t.search} title={t.search} onclick={openSearch}>
          <Icon name="search" />
          {t.searchShort}
          <kbd>⌘K</kbd>
        </button>
        <a class="btn btn-primary" href="mailto:{AUTHOR_EMAIL}">{t.contact}</a>
      </div>

      <div class="actions mobile">
        <button class="icon-btn" type="button" aria-label={t.search} onclick={openSearch}>
          <Icon name="search" size={20} />
        </button>
        <button
          class="icon-btn"
          type="button"
          aria-label={t.menu}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onclick={() => (menuOpen = !menuOpen)}
        >
          <Icon name={menuOpen ? 'x' : 'menu'} size={22} />
        </button>
      </div>
    </div>
  </div>

  <nav class="subnav" aria-label={t.sections}>
    <ul class="container tabs" role="list">
      {#each SECTIONS as item (item.href)}
        {@const active = isActive(item.href, page.url.pathname)}
        <li>
          <a class="tab" class:active href={localizePath(item.href, lang)} aria-current={active ? 'page' : undefined}>
            <Icon name={item.icon} size={18} />
            {item.label}
          </a>
        </li>
      {/each}
    </ul>
  </nav>

  {#if menuOpen}
    <div class="sheet" id="mobile-menu">
      <ul class="sheet-list" role="list">
        {#each SECTIONS as item (item.href)}
          <li>
            <a href={localizePath(item.href, lang)} aria-current={isActive(item.href, page.url.pathname) ? 'page' : undefined}>
              {item.label}
            </a>
          </li>
        {/each}
        <li class="sheet-row">
          <LanguageMenu {lang} inline />
          <button class="icon-btn" type="button" aria-label={t.theme} onclick={() => theme.toggle()}>
            <span class="sun"><Icon name="sun" size={20} /></span>
            <span class="moon"><Icon name="moon" size={20} /></span>
          </button>
        </li>
      </ul>
      <div class="sheet-bar">
        <button class="btn btn-outline" type="button" onclick={openSearch}>{t.searchShort}</button>
        <a class="btn btn-primary" href="mailto:{AUTHOR_EMAIL}">{t.contact}</a>
      </div>
    </div>
  {/if}
</header>

<style>
  .header {
    position: sticky;
    top: 0;
    z-index: 50;
    background: var(--surface);
  }

  .bar {
    background: var(--surface);
  }

  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: var(--nav-h);
    gap: 24px;
  }

  .start {
    display: flex;
    align-items: center;
    gap: 4px;
    height: 100%;
    min-width: 0;
  }

  .back {
    margin-left: -10px;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    height: 100%;
    color: var(--text);
    font-size: 18px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  .brand img {
    width: 24px;
    height: 24px;
    border-radius: 7px;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .actions.mobile {
    display: none;
    gap: 4px;
  }

  .icon-btn {
    display: inline-grid;
    place-items: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 0;
    border-radius: var(--r-pill);
    background: transparent;
    color: var(--text);
    transition: background-color var(--ease-in);
  }

  .icon-btn:hover {
    background: var(--menu-hover);
  }

  .moon {
    display: none;
  }

  :global([data-theme='halo-dark']) .sun {
    display: none;
  }
  :global([data-theme='halo-dark']) .moon {
    display: contents;
  }
  @media (prefers-color-scheme: dark) {
    :global(:root:not([data-theme='halo-light'])) .sun {
      display: none;
    }
    :global(:root:not([data-theme='halo-light'])) .moon {
      display: contents;
    }
  }

  kbd {
    font-family: var(--font-sans);
    font-size: 12px;
    line-height: 20px;
    color: var(--text-2);
  }

  .subnav {
    position: relative;
    background: var(--surface);
    box-shadow: var(--shadow-bar);
  }

  /* measured: 1px hairline drawn over the top edge, takes no space */
  .subnav::after {
    content: '';
    position: absolute;
    inset: 0 0 auto;
    border-top: 1px solid var(--line-nav);
    pointer-events: none;
  }

  ul.tabs {
    display: flex;
    gap: 16px;
    height: var(--subnav-h);
    margin-block: 0;
    padding-inline: var(--gutter);
    overflow-x: auto;
    scrollbar-width: none;
  }

  .tabs::-webkit-scrollbar {
    display: none;
  }

  /* the global svg max-width: 100% drops the icon from min-content, so without this
     the tabs shrink on a narrow screen and each icon runs into the previous label */
  .tabs li {
    flex-shrink: 0;
  }

  .tab {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 100%;
    font-size: 14px;
    font-weight: 400;
    color: var(--text-strong);
    white-space: nowrap;
    transition: color var(--ease-in);
  }

  .tab:hover {
    color: var(--primary-text);
  }

  .tab.active {
    font-weight: 500;
  }

  .tab.active::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    background: var(--primary-accent);
  }

  .sheet {
    position: fixed;
    inset: var(--nav-h) 0 0;
    z-index: 49;
    display: flex;
    flex-direction: column;
    background: var(--surface);
    overflow-y: auto;
  }

  .sheet-list {
    flex: 1;
    margin: 0;
    padding: 8px 0 0;
  }

  .sheet-list li {
    padding: 0 var(--gutter);
  }

  .sheet-list a {
    display: block;
    padding: 20px 0;
    border-bottom: 1px solid var(--divider);
    font-size: 18px;
    line-height: 26px;
    font-weight: 500;
    color: var(--text);
  }

  .sheet-list a[aria-current='page'] {
    color: var(--primary-text);
  }

  .sheet-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-block: 12px !important;
  }

  .sheet-bar {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    padding: 16px var(--gutter) max(16px, env(safe-area-inset-bottom));
    border-top: 1px solid var(--divider);
  }

  @media (max-width: 903.9px) {
    .actions.desktop {
      display: none;
    }
    .actions.mobile {
      display: flex;
    }
    ul.tabs {
      gap: 20px;
    }
  }

  @media (min-width: 904px) {
    .sheet {
      display: none;
    }
  }
</style>
