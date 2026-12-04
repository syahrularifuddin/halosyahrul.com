<script lang="ts">
  import Icon from '#lib/components/Icon.svelte';

  import { panZoom } from './pan-zoom';

  let { src, alt, onclose }: { src: string; alt: string; onclose: () => void } = $props();

  const MAX = 4;
  let dialog: HTMLDialogElement | undefined = $state();
  let img: HTMLImageElement | undefined = $state();
  let scale = $state(1);
  let closing = $state(false);
  let zoom: (step: number) => void = () => {};

  $effect(() => {
    dialog?.showModal();
    if (img) zoom = panZoom(img, MAX, (s) => (scale = s), true).zoom;
  });

  /** 200ms fade-out, then close (Esc, X and a click outside the image all land here) */
  function close() {
    if (closing) return;
    closing = true;
    setTimeout(() => dialog?.close(), 200);
  }
</script>

<dialog
  bind:this={dialog}
  class="viewer"
  class:closing
  aria-label={alt || 'Image'}
  oncancel={(event) => {
    event.preventDefault();
    close();
  }}
  onclose={onclose}
  onclick={(event) => event.target === dialog && close()}
>
  <button type="button" class="tool close" aria-label="Close" onclick={close}><Icon name="x" size={24} /></button>
  <img bind:this={img} {src} {alt} draggable="false" />
  <div class="zoom">
    <button type="button" class="tool" aria-label="Zoom Out" disabled={scale <= 1} onclick={() => zoom(-0.5)}><Icon name="zoom-out" size={20} /></button>
    <span class="tool level">{Math.round(scale * 100)}%</span>
    <button type="button" class="tool" aria-label="Zoom In" disabled={scale >= MAX} onclick={() => zoom(0.5)}><Icon name="zoom-in" size={20} /></button>
  </div>
</dialog>

<style>
  .viewer {
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: #fff;
    touch-action: none;
    animation: fade 0.2s ease-out;
    transition: opacity 0.2s ease-out;
  }

  .viewer[open] {
    display: grid;
    place-items: center;
  }

  .viewer::backdrop {
    background: rgba(0, 0, 0, 0.95);
  }

  .viewer.closing,
  .viewer.closing::backdrop {
    opacity: 0;
  }

  img {
    max-width: 90vw;
    max-height: 85vh;
    object-fit: contain;
    user-select: none;
    transition: transform 0.2s ease-out;
  }

  .tool {
    display: grid;
    place-items: center;
    min-width: 40px;
    height: 40px;
    padding: 0 8px;
    border: 0;
    border-radius: var(--r-pill);
    background: rgba(0, 0, 0, 0.4);
    color: #fff;
    backdrop-filter: blur(4px);
  }

  button.tool:hover {
    background: rgba(0, 0, 0, 0.7);
  }

  .tool:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  .close {
    position: fixed;
    top: 16px;
    right: 16px;
    z-index: 1;
  }

  .zoom {
    position: fixed;
    bottom: 24px;
    left: 50%;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 12px;
    transform: translateX(-50%);
  }

  .level {
    min-width: 56px;
    font-size: 14px;
  }

  .viewer :global(:focus-visible) {
    box-shadow: 0 0 0 2px #000, 0 0 0 4px #fff;
  }

  @keyframes fade {
    from {
      opacity: 0;
    }
  }
</style>
