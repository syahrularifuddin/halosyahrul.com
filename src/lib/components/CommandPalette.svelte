<script lang="ts">
  import { ui } from '#lib/state.svelte.ts';

  /** The palette itself loads on first open, so pages do not pay for it up front. */
  let used = $state(false);

  $effect(() => {
    if (ui.paletteOpen) used = true;
  });

  function onKeydown(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      ui.paletteOpen = !ui.paletteOpen;
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

{#if used}
  {#await import('./PaletteDialog.svelte') then { default: PaletteDialog }}
    <PaletteDialog />
  {/await}
{/if}
