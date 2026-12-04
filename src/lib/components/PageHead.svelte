<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title: string;
    eyebrow?: string;
    description?: string;
    /** extra content under the description (meta row, actions) */
    children?: Snippet;
  }

  let { title, eyebrow, description, children }: Props = $props();
</script>

<header class="head">
  <div class="container">
    {#if eyebrow}<p class="t-eyebrow">{eyebrow}</p>{/if}
    <h1 class="t-display">{title}</h1>
    {#if description}<p class="t-body desc">{description}</p>{/if}
    {@render children?.()}
  </div>
</header>

<style>
  .head {
    padding: 56px 0 32px;
    background: var(--grad-fade);
  }

  .head .container {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .desc {
    max-width: 720px;
  }

  @media (max-width: 599.9px) {
    .head {
      padding: 32px 0 20px;
    }
  }
</style>
