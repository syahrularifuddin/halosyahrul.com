<script lang="ts">
  interface Props {
    code: string;
    /** repo path shown above the code */
    file?: string;
  }

  let { code, file }: Props = $props();
</script>

<figure class="snippet">
  {#if file}<figcaption>{file}</figcaption>{/if}
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <pre tabindex="0"><code>{code}</code></pre>
</figure>

<style>
  .snippet {
    min-width: 0;
    overflow: hidden;
    border-radius: var(--r-card);
    border: 1px solid var(--divider);
    background: var(--code-bg);
  }

  figcaption {
    padding: 8px 16px;
    border-bottom: 1px solid var(--divider);
    background: var(--surface);
    font-family: var(--font-mono);
    font-size: 12px;
    line-height: 20px;
    color: var(--text-2);
    overflow-wrap: anywhere;
  }

  pre {
    margin: 0;
    padding: 16px;
    overflow-x: auto;
    font-size: 13px;
    line-height: 20px;
    color: var(--text);
  }

  pre:focus-visible {
    border-radius: 0 0 var(--r-card) var(--r-card);
  }
</style>
