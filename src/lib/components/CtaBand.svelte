<script lang="ts">
  interface Props {
    title: string;
    description?: string;
    href: string;
    label: string;
  }

  let { title, description, href, label }: Props = $props();
</script>

<section class="cta">
  <div class="container inner">
    <h2 class="title">{title}</h2>
    {#if description}<p class="desc">{description}</p>{/if}
    <a class="btn btn-primary" {href}>{label}</a>
  </div>
</section>

<style>
  .cta {
    background: var(--surface-dark);
    color: var(--on-dark);
  }

  .inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    min-height: 200px;
    padding-block: 32px;
    text-align: center;
  }

  .title {
    font-size: 40px;
    line-height: 48px;
    font-weight: 700;
    letter-spacing: -0.008em;
  }

  .desc {
    font-size: 16px;
    line-height: 24px;
    color: var(--on-dark-2);
  }

  .btn {
    margin-top: 8px;
  }

  .cta :global(:focus-visible) {
    box-shadow: 0 0 0 2px var(--surface-dark), 0 0 0 4px #7aa2ff;
  }

  @media (max-width: 599.9px) {
    .title {
      font-size: 27px;
      line-height: 36px;
    }
  }
</style>
