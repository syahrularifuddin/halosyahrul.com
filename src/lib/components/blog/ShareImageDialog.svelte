<script lang="ts">
  import { SHARE_IMAGE } from '#lib/blog/locales.ts';
  import { SHARE_IMAGE_FORMATS, shareImage, type ShareImageFormat } from '#lib/blog/share.ts';
  import Icon from '#lib/components/Icon.svelte';
  import { type Lang, pickLocale } from '#lib/i18n.ts';

  interface Props {
    open: boolean;
    /** `{lang}/blog/{slug}` */
    path: string;
    slug: string;
    url: string;
    title: string;
    lang: Lang;
  }

  let { open = $bindable(), path, slug, url, title, lang }: Props = $props();

  const t = $derived(pickLocale(SHARE_IMAGE, lang));

  let dialog: HTMLDialogElement | undefined = $state();
  let format = $state<ShareImageFormat>(SHARE_IMAGE_FORMATS[0]);
  let loadedSrc = $state('');
  let copied = $state(false);
  /** pre-fetched while open: iOS drops the share sheet if the tap is spent on a fetch */
  let prepared = $state<{ src: string; file: File } | null>(null);

  const image = $derived(shareImage(path, slug, format));
  const file = $derived(prepared?.src === image.src ? prepared.file : null);

  // showModal() gives the top layer, inert background, Esc to close and focus return
  $effect(() => {
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  });

  $effect(() => {
    if (!open || typeof navigator.canShare !== 'function') return;
    const { src, fileName } = image;
    const type = format.type;
    let cancelled = false;
    fetch(src)
      .then((res) => (res.ok ? res.blob() : Promise.reject(new Error(String(res.status)))))
      .then((blob) => {
        const next = new File([blob], fileName, { type });
        if (!cancelled && navigator.canShare({ files: [next] })) prepared = { src, file: next };
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  });

  function copy() {
    if (copied) return;
    navigator.clipboard.writeText(url).catch(() => {});
    copied = true;
    setTimeout(() => (copied = false), 1500);
  }
</script>

<!-- a click on the dialog itself is a click on the backdrop -->
<dialog
  bind:this={dialog}
  class="modal"
  aria-labelledby="share-image-title"
  onclose={() => (open = false)}
  onclick={(event) => event.target === dialog && (open = false)}
>
  <!-- rendered only while open: the image endpoints are never crawled or fetched before the visitor asks -->
  {#if open}
    <div class="box">
      <div class="head">
        <h2 class="t-h3" id="share-image-title">{t.title}</h2>
        <button type="button" class="close" aria-label={t.close} onclick={() => (open = false)}><Icon name="x" size={20} /></button>
      </div>

      <div class="formats" role="radiogroup" aria-label={t.size}>
        {#each SHARE_IMAGE_FORMATS as item (item.id)}
          <button type="button" role="radio" aria-checked={item.id === format.id} onclick={() => (format = item)}>{t[item.id]}</button>
        {/each}
      </div>

      <div class="frame" style:aspect-ratio="{format.width} / {format.height}" style:max-width="min(100%, calc(48vh * {format.width} / {format.height}))">
        {#if loadedSrc !== image.src}<div class="skeleton" aria-hidden="true"></div>{/if}
        {#key image.src}
          <img
            src={image.src}
            alt="{t.preview}: {title}"
            width={format.width}
            height={format.height}
            decoding="async"
            onload={() => (loadedSrc = image.src)}
          />
        {/key}
      </div>

      <div class="actions" class:three={file}>
        <a class="btn btn-primary" href={image.src} download={image.fileName} rel="external" data-sveltekit-preload-data="off">
          <Icon name="download" />
          {t.download}
        </a>
        {#if file}
          <button type="button" class="btn btn-outline" onclick={() => navigator.share({ files: [file], title }).catch(() => {})}>
            <Icon name="share-2" />
            {t.share}
          </button>
        {/if}
        <button type="button" class="btn btn-outline copy" class:done={copied} onclick={copy}>
          <Icon name={copied ? 'check' : 'link'} />
          {copied ? t.copied : t.copy}
        </button>
      </div>
      <p class="t-caption hint">{t.hint}</p>
    </div>
  {/if}
</dialog>

<style>
  .modal {
    width: min(512px, calc(100% - 32px));
    max-height: calc(100% - 32px);
    padding: 0;
    border: 1px solid var(--divider);
    border-radius: var(--r-panel);
    background: var(--surface);
    color: var(--text);
    box-shadow: var(--shadow-card);
  }

  .modal[open] {
    animation: pop 0.2s ease-out;
  }

  .modal::backdrop {
    background: var(--overlay);
  }

  .box {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 24px;
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .close {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border: 0;
    border-radius: var(--r-pill);
    background: transparent;
    color: var(--text);
  }

  .close:hover {
    background: var(--menu-hover);
  }

  .formats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }

  .formats button {
    height: 36px;
    padding: 0 8px;
    border: 1px solid var(--border);
    border-radius: var(--r-pill);
    background: var(--surface);
    font-size: 14px;
    font-weight: 500;
    color: var(--text);
    white-space: nowrap;
  }

  .formats button[aria-checked='true'] {
    border-color: var(--primary);
    background: var(--primary);
    color: #fff;
  }

  .frame {
    position: relative;
    width: 100%;
    margin: 0 auto;
    overflow: hidden;
    border-radius: var(--r-card);
    border: 1px solid var(--divider);
    background: var(--surface-2);
  }

  .frame img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .skeleton {
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, var(--surface-2), var(--surface-blue), var(--surface-2));
    background-size: 200% 100%;
    animation: shimmer 1.2s linear infinite;
  }

  .actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .actions.three {
    grid-template-columns: repeat(3, 1fr);
  }

  .actions .btn {
    padding: 0 12px;
  }

  .copy.done {
    background: var(--primary-tint);
  }

  .hint {
    color: var(--text-2);
    text-align: center;
    font-weight: 400;
  }

  @keyframes pop {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }

  @keyframes shimmer {
    to {
      background-position: -200% 0;
    }
  }

  @media (max-width: 599.9px) {
    .modal {
      width: 100%;
      max-width: none;
      margin: auto 0 0;
      border-radius: var(--r-panel) var(--r-panel) 0 0;
    }
    .formats {
      grid-template-columns: 1fr 1fr;
    }
    .actions.three {
      grid-template-columns: 1fr 1fr;
    }
    .actions.three .copy {
      grid-column: span 2;
    }
  }
</style>
