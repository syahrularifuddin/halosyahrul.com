<script lang="ts">
  import { tick } from 'svelte';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';

  import { loadSearchIndex, type SearchIndex } from '#lib/blog/search-index.ts';
  import Icon from '#lib/components/Icon.svelte';
  import { langFromPath, pickLocale } from '#lib/i18n.ts';
  import { PALETTE_LOCALES, type PaletteItem, paletteItems } from '#lib/palette.ts';
  import { postSlugs, ui } from '#lib/state.svelte.ts';
  import { theme } from '#lib/theme.svelte.ts';

  const lang = $derived(langFromPath(page.url.pathname));
  const t = $derived(pickLocale(PALETTE_LOCALES, lang));

  let dialog: HTMLDialogElement | undefined = $state();
  let input: HTMLInputElement | undefined = $state();
  let list: HTMLUListElement | undefined = $state();
  let query = $state('');
  let active = $state(0);
  let index = $state<SearchIndex | null>(null);
  let indexFailed = $state(false);

  const items = $derived(
    paletteItems(
      { query, lang, pathname: page.url.pathname, postSlugs: postSlugs(), dark: theme.effective === 'dark', index },
      t
    )
  );
  const current = $derived(items.length ? Math.min(active, items.length - 1) : -1);
  const searching = $derived(query.trim() !== '');
  const GROUP = $derived({ pages: t.pages, actions: t.actions, posts: t.posts });

  // open/close follows ui.paletteOpen; showModal gives the top layer, inert page, Esc and focus return
  $effect(() => {
    if (!dialog) return;
    if (ui.paletteOpen && !dialog.open) {
      query = '';
      active = 0;
      dialog.showModal();
      document.body.style.overflow = 'hidden';
      input?.focus();
      if (!index) {
        indexFailed = false;
        loadSearchIndex()
          .then((data) => (index = data))
          .catch(() => (indexFailed = true));
      }
    } else if (!ui.paletteOpen && dialog.open) {
      dialog.close();
    }
  });

  $effect(() => {
    if (current < 0 || !list) return;
    list.querySelector(`[data-index="${current}"]`)?.scrollIntoView({ block: 'nearest' });
  });

  function onClose() {
    document.body.style.overflow = '';
    ui.paletteOpen = false;
  }

  async function run(item: PaletteItem) {
    ui.paletteOpen = false;
    if (item.href) {
      await tick();
      goto(item.href);
    } else theme.toggle();
  }

  function onKeydown(event: KeyboardEvent) {
    const count = items.length;
    if (event.key === 'ArrowDown' && count) active = (current + 1) % count;
    else if (event.key === 'ArrowUp' && count) active = (current - 1 + count) % count;
    else if (event.key === 'Enter' && current >= 0) run(items[current]!);
    else return;
    event.preventDefault();
  }

  const optionId = (i: number) => `palette-option-${i}`;
</script>

<!-- clicks on the dialog itself (outside the panel) close it -->
<dialog
  bind:this={dialog}
  class="palette"
  aria-label={t.title}
  onclose={onClose}
  onclick={(event) => event.target === dialog && (ui.paletteOpen = false)}
>
  <div class="panel">
    <div class="search">
      <Icon name="search" size={18} />
      <input
        bind:this={input}
        bind:value={query}
        oninput={() => (active = 0)}
        onkeydown={onKeydown}
        type="text"
        role="combobox"
        aria-label={t.placeholder}
        aria-expanded="true"
        aria-controls="palette-list"
        aria-autocomplete="list"
        aria-activedescendant={current >= 0 ? optionId(current) : undefined}
        placeholder={t.placeholder}
        autocomplete="off"
        spellcheck="false"
      />
      <kbd class="esc">Esc</kbd>
    </div>

    <ul bind:this={list} id="palette-list" role="listbox" aria-label={t.title}>
      {#if ui.paletteOpen}
        {#each items as item, i (item.id)}
          <li role="presentation">
            {#if i === 0 || items[i - 1]!.group !== item.group}
              <div class="group" role="presentation">{GROUP[item.group]}</div>
            {/if}
            <!-- keyboard runs through the combobox input (aria-activedescendant), focus never moves here -->
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
            <div
              id={optionId(i)}
              class="option"
              class:active={i === current}
              role="option"
              aria-selected={i === current}
              data-index={i}
              onmousemove={() => i !== current && (active = i)}
              onclick={() => run(item)}
            >
              <Icon name={item.icon} />
              <span class="label">{item.label}</span>
              {#if item.hint}<span class="hint">{item.hint}</span>{/if}
            </div>
          </li>
        {/each}
        {#if searching && !index && !indexFailed}
          <li role="presentation" class="state">{t.loading}</li>
        {:else if searching && items.length === 0}
          <li role="presentation" class="state empty">{t.empty}</li>
        {/if}
      {/if}
    </ul>

    <div class="foot" aria-hidden="true">
      <span><kbd>↑↓</kbd> {t.hintNavigate}</span>
      <span><kbd>↵</kbd> {t.hintSelect}</span>
      <span><kbd>esc</kbd> {t.hintClose}</span>
    </div>
  </div>
</dialog>

<style>
  .palette {
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    padding: 12vh 16px 16px;
    border: 0;
    background: transparent;
    color: var(--text);
  }

  .palette[open] {
    display: flex;
    justify-content: center;
    align-items: flex-start;
  }

  .palette::backdrop {
    background: var(--overlay);
    backdrop-filter: blur(2px);
    animation: fade-in 150ms ease-out;
  }

  .panel {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: 576px;
    max-height: 70vh;
    overflow: hidden;
    border-radius: var(--r-card);
    border: 1px solid var(--divider);
    background: var(--grad-menu), var(--surface);
    box-shadow: var(--shadow-card);
    animation: palette-in 160ms ease-out;
  }

  .search {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 20px;
    border-bottom: 1px solid var(--divider);
    color: var(--text-2);
  }

  input {
    flex: 1;
    min-width: 0;
    height: 56px;
    border: 0;
    background: transparent;
    font-size: 16px;
    color: var(--text);
  }

  input::placeholder {
    color: var(--text-3);
  }

  input:focus-visible {
    outline: none;
    box-shadow: none;
  }

  kbd {
    font-family: var(--font-sans);
    font-size: 12px;
    font-weight: 500;
  }

  .esc {
    padding: 0 6px;
    border: 1px solid var(--border);
    border-radius: var(--r-chip);
    color: var(--text-2);
  }

  ul {
    flex: 1;
    margin: 0;
    padding: 8px;
    overflow-y: auto;
    overscroll-behavior: contain;
    list-style: none;
  }

  .group {
    padding: 12px 8px 6px;
    font-size: 12px;
    line-height: 20px;
    font-weight: 500;
    color: var(--text-2);
  }

  .option {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px;
    border-radius: var(--r-chip);
    font-size: 14px;
    line-height: 22px;
    font-weight: 500;
    color: var(--text);
    cursor: pointer;
  }

  .option.active {
    background: var(--menu-hover);
    color: var(--primary-text);
  }

  .label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .hint {
    font-size: 12px;
    color: var(--text-2);
  }

  .option.active .hint {
    color: var(--primary-text);
  }

  .state {
    padding: 12px 8px;
    font-size: 14px;
    color: var(--text-2);
  }

  .state.empty {
    padding-block: 24px;
    text-align: center;
  }

  .foot {
    display: flex;
    gap: 16px;
    padding: 10px 20px;
    border-top: 1px solid var(--divider);
    font-size: 12px;
    line-height: 20px;
    color: var(--text-2);
  }

  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }

  @keyframes palette-in {
    from {
      opacity: 0;
      transform: translateY(-8px) scale(0.98);
    }
  }

  @media (min-width: 904px) {
    .palette {
      padding-top: 16vh;
    }
  }

  @media (max-width: 599.9px) {
    .esc,
    .foot {
      display: none;
    }
  }
</style>
