<script lang="ts">
  import { navigating } from '$app/state';

  /**
   * Navigation progress bar: climbs towards 90% while a client-side navigation
   * is pending, then completes and fades out. Replaces the old TopLoader.
   */
  let progress = $state(0);
  let visible = $state(false);
  let hide: ReturnType<typeof setTimeout>;

  $effect(() => {
    if (!navigating.to) return;
    clearTimeout(hide);
    visible = true;
    progress = 0.08;
    const timer = setInterval(() => (progress = Math.min(0.9, progress + Math.random() * 0.08)), 67);
    return () => {
      clearInterval(timer);
      progress = 1;
      hide = setTimeout(() => {
        visible = false;
        progress = 0;
      }, 300);
    };
  });
</script>

{#if visible}
  <div class="bar" style:transform="scaleX({progress})" aria-hidden="true"></div>
{/if}

<style>
  .bar {
    position: fixed;
    inset: 0 0 auto;
    z-index: 9999;
    height: 3px;
    background: var(--primary-accent);
    box-shadow: 0 0 8px var(--primary-tint);
    transform-origin: left;
    transition: transform 0.2s ease-out;
  }
</style>
