<script lang="ts">
  /** Thin bar at the top of the viewport that fills as the element `targetId` is read. */
  let { targetId }: { targetId: string } = $props();

  let progress = $state(0);

  $effect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = target.getBoundingClientRect();
      const total = rect.height - innerHeight;
      progress = Math.min(1, Math.max(0, total > 0 ? -rect.top / total : 1));
    };
    const onScroll = () => (frame ||= requestAnimationFrame(update));
    frame = requestAnimationFrame(update);
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  });
</script>

<div class="progress" aria-hidden="true"><div class="bar" style:transform="scaleX({progress})"></div></div>

<style>
  .progress {
    position: fixed;
    inset: 0 0 auto;
    z-index: 60;
    height: 3px;
    pointer-events: none;
  }

  .bar {
    height: 100%;
    background: var(--primary-accent);
    transform-origin: left;
  }
</style>
