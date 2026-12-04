<script lang="ts">
  interface Props {
    /** HTML rendered at build time from our own markdown */
    html: string;
    /** every h2 but the first starts a new section with a divider (Now page) */
    sectioned?: boolean;
  }

  let { html, sectioned = false }: Props = $props();
</script>

<div class="prose" class:sectioned>
  {@html html}
</div>

<style>
  .prose {
    max-width: 720px;
    font-size: 17px;
    line-height: 28px;
    color: var(--text);
    overflow-wrap: break-word;
  }

  .prose > :global(* + *) {
    margin-top: 16px;
  }

  .prose :global(h2) {
    margin-top: 40px;
    font-size: 24px;
    line-height: 32px;
    font-weight: 600;
  }

  .prose :global(h3) {
    margin-top: 32px;
    font-size: 20px;
    line-height: 28px;
    font-weight: 600;
  }

  .prose > :global(:first-child) {
    margin-top: 0;
  }

  .prose.sectioned :global(h2 ~ h2) {
    padding-top: 32px;
    border-top: 1px solid var(--divider);
  }

  .prose :global(:is(h2, h3) + *) {
    margin-top: 12px;
  }

  .prose :global(a) {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .prose :global(a.hash-anchor) {
    display: none;
  }

  .prose :global(:is(ul, ol)) {
    padding-left: 24px;
  }

  .prose :global(li + li) {
    margin-top: 6px;
  }

  .prose :global(strong) {
    font-weight: 600;
  }

  .prose :global(code) {
    padding: 2px 6px;
    border-radius: var(--r-chip);
    background: var(--code-bg);
    font-size: 0.9em;
  }

  .prose :global(blockquote) {
    padding-left: 16px;
    border-left: 3px solid var(--primary-accent);
    color: var(--text-2);
  }

  .prose :global(hr) {
    border: 0;
    border-top: 1px solid var(--divider);
  }

  .prose :global(img) {
    border-radius: var(--r-card);
  }

  @media (max-width: 599.9px) {
    .prose {
      font-size: 16px;
      line-height: 26px;
    }
  }
</style>
