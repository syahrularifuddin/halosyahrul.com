<script lang="ts">
  import { onMount, tick, untrack } from 'svelte';
  import { goto } from '$app/navigation';

  import type { SearchIndexPost } from '#lib/blog/search-index.ts';
  import { loadSearchIndex } from '#lib/blog/search-index.ts';
  import type { Lang } from '#lib/i18n.ts';
  import { historyStep, type Line, runCommand, terminalText, welcomeLines } from '#lib/terminal.ts';

  interface Props {
    lang: Lang;
    currently?: string;
  }

  let { lang, currently }: Props = $props();

  const t = $derived(terminalText(lang));
  const inputId = $props.id();

  // raw: lines are replaced, never mutated, so a pending line can be found by identity.
  // The parent re-creates this component when the language changes.
  let lines = $state.raw<Line[]>(untrack(() => welcomeLines(lang)));
  // The prerendered page has the static mood; swap in the one for the visitor's clock.
  // The live region turns on only after the swap, so the swap is not announced on every visit.
  let live = $state(false);
  onMount(async () => {
    lines = welcomeLines(lang, new Date());
    await tick();
    live = true;
  });
  let value = $state('');
  let history: string[] = [];
  let historyIndex: number | null = null;
  let listed: SearchIndexPost[] = [];

  let scrollBox: HTMLDivElement;
  let input: HTMLInputElement;

  async function show(next: Line[]) {
    lines = next;
    await tick();
    scrollBox.scrollTop = scrollBox.scrollHeight;
  }

  async function onsubmit(event: SubmitEvent) {
    event.preventDefault();
    const raw = value;
    if (raw.trim()) history.push(raw.trim());
    historyIndex = null;
    value = '';

    const result = runCommand(raw, { lang, currently, listed, loadIndex: loadSearchIndex });
    if (result.clear) return show([]);
    await show([...lines, ...result.lines, ...(result.pending ? [result.pending] : [])]);
    if (!result.next) return;
    const done = await result.next;
    if (done.listed) listed = done.listed;
    await show([...lines.filter((line) => line !== result.pending), ...done.lines]);
    if (done.goto) goto(done.goto);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    const step = historyStep(history, historyIndex, event.key);
    if (!step) return;
    event.preventDefault();
    historyIndex = step.index;
    value = step.value;
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (the input is the keyboard target; a click anywhere just focuses it) -->
<div class="terminal" onclick={() => input.focus({ preventScroll: true })}>
  <div class="scroll" bind:this={scrollBox} aria-live={live ? 'polite' : 'off'}>
    {#each lines as line, i (i)}
      {#if line.kind === 'cmd'}
        <div><span class="prompt" aria-hidden="true">$</span> {line.text}</div>
      {:else if line.kind === 'mood'}
        <div>{line.text}{' '}<span class="muted">{line.note}</span></div>
      {:else}
        <div class="out" class:muted={line.kind === 'muted'}>{line.text}</div>
      {/if}
    {/each}
  </div>
  <form class="row" {onsubmit}>
    <label for={inputId} class="sr-only">{t.inputLabel}</label>
    <span class="prompt" aria-hidden="true">$</span>
    <input
      bind:this={input}
      bind:value
      id={inputId}
      {onkeydown}
      placeholder={t.placeholder}
      autocomplete="off"
      autocapitalize="off"
      autocorrect="off"
      spellcheck="false"
      enterkeyhint="send"
    />
  </form>
</div>

<style>
  .terminal {
    display: flex;
    flex-direction: column;
    height: 330px;
    padding: 16px 20px;
    border-radius: var(--r-tile);
    background: #1f2329;
    color: #e9f0ea;
    font-family: var(--font-mono);
    font-size: 14px;
    line-height: 1.7;
    cursor: text;
  }

  .scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: #4a525c transparent;
  }

  .scroll > div {
    overflow-wrap: anywhere;
  }

  .out {
    white-space: pre-wrap;
  }

  .muted {
    color: #a3aba6;
  }

  .prompt {
    color: #f29a6b;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  input {
    flex: 1;
    min-width: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    caret-color: #f29a6b;
    outline: none;
  }

  input::placeholder {
    color: #8f9792;
  }

  .terminal:has(input:focus-visible) {
    box-shadow: var(--focus);
  }

  input:focus-visible {
    box-shadow: none;
  }

  @media (max-width: 599.9px) {
    .terminal {
      height: 240px;
      padding: 12px 16px;
      font-size: 13px;
    }
    /* 16px stops iOS zooming into the field */
    input {
      font-size: 16px;
    }
  }
</style>
