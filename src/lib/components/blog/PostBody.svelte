<script lang="ts">
  import { type IconName, ICONS_URL } from '#lib/icons.ts';

  import { panZoom } from './pan-zoom';

  /** prerendered post HTML; the copy buttons and image tools are added on top in the browser */
  let { html }: { html: string } = $props();

  const ZOOM_MAX = 3;
  let body: HTMLElement | undefined = $state();
  let viewer = $state<{ src: string; alt: string } | null>(null);

  const icon = (name: IconName) =>
    `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="${ICONS_URL}#${name}"/></svg>`;

  function addCopyButton(block: Element) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-copy';
    button.setAttribute('aria-label', 'Copy code to clipboard');
    button.innerHTML = icon('copy');
    let timer = 0;
    button.onclick = () => {
      if (timer) return;
      navigator.clipboard.writeText(block.querySelector('pre')?.textContent ?? '').catch(() => {});
      button.innerHTML = icon('check');
      button.classList.add('done');
      timer = window.setTimeout(() => {
        button.innerHTML = icon('copy');
        button.classList.remove('done');
        timer = 0;
      }, 2000);
    };
    block.append(button);
  }

  /** fetch → blob → download; falls back to opening the image when that fails */
  async function download(url: string) {
    try {
      const res = await fetch(url);
      const blob = res.ok ? await res.blob() : null;
      if (!blob?.size) throw new Error('empty');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = new URL(url, location.href).pathname.split('/').pop() ?? 'image';
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      open(url, '_blank');
    }
  }

  function addImageTools(frame: Element) {
    const img = frame.querySelector('img');
    if (!img) return;
    const tools = document.createElement('div');
    tools.className = 'img-tools';
    tools.innerHTML =
      `<span><button type="button" data-act="full" aria-label="Fullscreen">${icon('maximize-2')}</button>` +
      `<button type="button" data-act="download" aria-label="Download Image">${icon('download')}</button></span>` +
      `<span><button type="button" data-act="out" aria-label="Zoom Out" hidden>${icon('zoom-out')}</button>` +
      `<button type="button" data-act="in" aria-label="Zoom In">${icon('zoom-in')}</button></span>`;
    const zoomOut = tools.querySelector<HTMLButtonElement>('[data-act="out"]')!;
    const zoomIn = tools.querySelector<HTMLButtonElement>('[data-act="in"]')!;
    const { zoom } = panZoom(img, ZOOM_MAX, (scale) => {
      zoomOut.hidden = scale <= 1;
      zoomIn.disabled = scale >= ZOOM_MAX;
    });
    tools.onclick = (event) => {
      const act = (event.target as Element).closest('button')?.dataset.act;
      if (act === 'full') viewer = { src: img.currentSrc || img.src, alt: img.alt };
      else if (act === 'download') download(img.src);
      else if (act === 'in') zoom(0.5);
      else if (act === 'out') zoom(-0.5);
    };
    frame.append(tools);
  }

  // re-runs when another post is shown: {@html} replaces the nodes, and the old buttons with them
  $effect(() => {
    void html;
    if (!body) return;
    body.querySelectorAll('.code-block').forEach(addCopyButton);
    body.querySelectorAll('figure.content-image .frame').forEach(addImageTools);
    // fade images in as they arrive (lazy loading is native)
    for (const img of body.querySelectorAll('img')) {
      if (img.complete) continue;
      img.classList.add('loading');
      const done = () => img.classList.remove('loading');
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    }
  });
</script>

<div id="post-body" class="prose" bind:this={body}>{@html html}</div>

{#if viewer}
  {#await import('./ImageViewer.svelte') then { default: ImageViewer }}
    <ImageViewer src={viewer.src} alt={viewer.alt} onclose={() => (viewer = null)} />
  {/await}
{/if}
