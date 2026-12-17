<script lang="ts">
  import { SHARE } from '#lib/blog/locales.ts';
  import { postSlugFromPath, shareUrl, socialShareLinks, type ShareTarget } from '#lib/blog/share.ts';
  import facebook from '#lib/brand/facebook.svg?raw';
  import linkedin from '#lib/brand/linkedin.svg?raw';
  import telegram from '#lib/brand/telegram.svg?raw';
  import tumblr from '#lib/brand/tumblr.svg?raw';
  import twitter from '#lib/brand/twitter.svg?raw';
  import whatsapp from '#lib/brand/whatsapp.svg?raw';
  import Icon from '#lib/components/Icon.svelte';
  import { type Lang, pickLocale } from '#lib/i18n.ts';

  import ShareImageDialog from './ShareImageDialog.svelte';

  interface Props {
    /** posts: `{lang}/blog/{slug}`; About / Now: `about` / `now` */
    path: string;
    title: string;
    description: string;
    tags?: string[];
    lang: Lang;
    /** one small row of icons with a hidden heading, for the post's meta row */
    compact?: boolean;
  }

  let { path, title, description, tags = [], lang, compact = false }: Props = $props();

  const LOGO: Record<ShareTarget['id'], string> = { facebook, linkedin, twitter, tumblr, whatsapp, telegram };

  const t = $derived(pickLocale(SHARE, lang));
  const url = $derived(shareUrl(path));
  const links = $derived(socialShareLinks({ url, title, description, tags }));
  const slug = $derived(postSlugFromPath(path));

  let copied = $state(false);
  let imageOpen = $state(false);

  function copy() {
    if (copied) return;
    navigator.clipboard.writeText(url).catch(() => {});
    copied = true;
    setTimeout(() => (copied = false), 1500);
  }

  /** a centred 600×600 popup, zoom-aware (old createPopup); the link itself still works without JS */
  function popup(event: MouseEvent, link: ShareTarget) {
    event.preventDefault();
    const zoom = innerWidth / screen.availWidth;
    const w = 600 / zoom;
    const left = (innerWidth - 600) / 2 / zoom + screenX;
    const top = (innerHeight - 600) / 2 / zoom + screenY;
    const win = open(link.href, link.id, `scrollbars=yes,width=${w},height=${w},top=${top},left=${left}`);
    if (win) win.opener = null;
    win?.focus();
  }
</script>

<section class="share" class:compact aria-labelledby="share-title">
  <h2 class={compact ? 'sr-only' : 't-h3'} id="share-title">{t.share}</h2>
  <div class="buttons">
    <button type="button" class="btn-icon" class:done={copied} aria-label={copied ? t.copied : t.copy} onclick={copy}>
      <Icon name={copied ? 'check' : 'copy'} size={compact ? 16 : 20} />
    </button>
    {#each links as link (link.id)}
      <a class="btn-icon" href={link.href} target="_blank" rel="noopener noreferrer external" aria-label={link.label} onclick={(event) => popup(event, link)}>
        <span class="logo" aria-hidden="true">{@html LOGO[link.id]}</span>
      </a>
    {/each}
    {#if slug}
      <button type="button" class="btn-icon" aria-label={t.shareImage} title={t.shareImage} aria-haspopup="dialog" onclick={() => (imageOpen = true)}>
        <Icon name="image" size={compact ? 16 : 20} />
      </button>
    {/if}
  </div>
  {#if slug}
    <ShareImageDialog bind:open={imageOpen} {path} {slug} {url} {title} {lang} />
  {/if}
</section>

<style>
  .share {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding-top: 48px;
    text-align: center;
  }

  .buttons {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }

  .btn-icon {
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    padding: 0;
    border: 1px solid var(--border);
    border-radius: var(--r-pill);
    background: var(--surface);
    color: var(--text);
    transition: color var(--ease-in), border-color var(--ease-in), background-color var(--ease-in);
  }

  .btn-icon:hover {
    border-color: var(--primary-text);
    color: var(--primary-text);
  }

  .btn-icon.done {
    border-color: var(--primary-text);
    background: var(--primary-tint);
    color: var(--primary-text);
  }

  .logo {
    display: contents;
  }

  .compact {
    padding-top: 0;
  }

  .compact .buttons {
    gap: 4px;
  }

  .compact .btn-icon {
    width: 32px;
    height: 32px;
    border-color: transparent;
    color: var(--text-2);
  }

  .compact .btn-icon:hover,
  .compact .btn-icon.done {
    border-color: transparent;
    background: var(--surface-2);
  }

  .compact .logo :global(svg) {
    width: 16px;
    height: 16px;
  }

  .logo :global(svg) {
    width: 20px;
    height: 20px;
  }
</style>
