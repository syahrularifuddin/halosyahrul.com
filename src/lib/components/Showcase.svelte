<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    title?: string;
    description?: string;
    /** controls above the tiles (search box) */
    tools?: Snippet;
    children: Snippet;
    id?: string;
  }

  let { title, description, tools, children, id }: Props = $props();
</script>

<section class="showcase" {id} aria-labelledby={title && id ? `${id}-title` : undefined}>
  <div class="container">
    {#if title}
      <div class="section-head">
        <h2 class="t-display" id={id ? `${id}-title` : undefined}>{title}</h2>
        {#if description}<p class="t-body">{description}</p>{/if}
      </div>
    {/if}
    {#if tools}<div class="tools">{@render tools()}</div>{/if}
    {@render children()}
  </div>
</section>

<style>
  .showcase {
    max-width: var(--showcase-max);
    margin: 0 auto;
    padding: 64px 0;
    border-radius: var(--r-showcase);
    background: var(--grad-showcase);
  }

  .tools {
    max-width: 560px;
    margin: 0 auto 32px;
  }

  @media (max-width: 1569.9px) {
    .showcase {
      margin-inline: 24px;
    }
  }

  @media (max-width: 599.9px) {
    .showcase {
      margin-inline: 0;
      padding: 40px 0;
      border-radius: var(--r-panel-lg);
    }
  }
</style>
