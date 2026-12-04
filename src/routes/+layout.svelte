<script lang="ts">
  import '#lib/styles/base.css';

  import { onMount } from 'svelte';
  import { dev } from '$app/env';

  import font from '#lib/fonts/dm-sans-latin-wght.woff2?url';
  import { theme } from '#lib/theme.svelte.ts';

  let { children } = $props();

  onMount(() => {
    theme.init();
    if (dev || !('serviceWorker' in navigator)) return;
    const register = () => navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    if (document.readyState === 'complete') register();
    else addEventListener('load', register, { once: true });
  });
</script>

<svelte:head>
  <link rel="preload" href={font} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

{@render children()}
