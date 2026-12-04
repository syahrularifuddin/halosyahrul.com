<script lang="ts">
  import Icon from '#lib/components/Icon.svelte';
  import { SHARE } from '#lib/data/locales.ts';
  import { type Lang, pickLocale } from '#lib/i18n.ts';
  import { shareLinks } from '#lib/pages.ts';

  interface Props {
    lang: Lang;
    /** absolute URL being shared */
    url: string;
    title: string;
    description: string;
  }

  let { lang, url, title, description }: Props = $props();

  const t = $derived(pickLocale(SHARE, lang));
  const links = $derived(shareLinks(url, title, description));
  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout>;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      return;
    }
    copied = true;
    clearTimeout(timer);
    timer = setTimeout(() => (copied = false), 1500);
  }
</script>

<section class="share" aria-labelledby="share-title">
  <h2 class="t-h3" id="share-title">{t.share}</h2>
  <ul class="row" role="list">
    <li>
      <button type="button" class="item" class:done={copied} onclick={copy}>
        <Icon name={copied ? 'check' : 'copy'} size={16} />
        {copied ? t.copied : t.copy}
      </button>
      <span class="sr-only" aria-live="polite">{copied ? t.copied : ''}</span>
    </li>
    {#each links as link (link.name)}
      <li><a class="item" href={link.href} target="_blank" rel="noopener noreferrer">{link.name}</a></li>
    {/each}
  </ul>
</section>

<style>
  .share {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    text-align: center;
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin: 0;
    padding: 0;
  }

  .item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 16px;
    border: 1px solid var(--border);
    border-radius: var(--r-pill);
    background: var(--surface);
    color: var(--text);
    font-size: 14px;
    line-height: 22px;
    font-weight: 500;
    transition: border-color var(--ease-in), background-color var(--ease-in);
  }

  .item:hover {
    border-color: var(--primary-text);
  }

  .done {
    border-color: var(--primary-text);
    background: var(--primary-tint);
    color: var(--primary-text);
  }
</style>
