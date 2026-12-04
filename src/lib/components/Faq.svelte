<script lang="ts">
  import Icon from '#lib/components/Icon.svelte';

  interface Props {
    title: string;
    items: { question: string; answer: string }[];
  }

  let { title, items }: Props = $props();
</script>

<section class="section faq" aria-labelledby="faq-title">
  <div class="container">
    <h2 class="t-display head" id="faq-title">{title}</h2>
    <div class="list">
      {#each items as item (item.question)}
        <details>
          <summary>
            <span>{item.question}</span>
            <span class="chev" aria-hidden="true"><Icon name="chevron-down" size={20} /></span>
          </summary>
          <p class="answer">{item.answer}</p>
        </details>
      {/each}
    </div>
  </div>
</section>

<style>
  .head {
    text-align: center;
    margin-bottom: 24px;
  }

  .list {
    max-width: calc(var(--faq-w) + 32px);
    margin: 0 auto;
  }

  details {
    padding: 0 16px;
    border-bottom: 1px solid var(--divider);
  }

  summary {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24px 0;
    font-size: 18px;
    line-height: 26px;
    font-weight: 500;
    color: var(--text);
    cursor: pointer;
    list-style: none;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  .chev {
    display: inline-flex;
    padding-left: 24px;
    transition: transform var(--ease-line);
  }

  details[open] .chev {
    transform: rotate(180deg);
  }

  .answer {
    margin-top: -10px;
    padding-bottom: 24px;
    font-size: 16px;
    line-height: 24px;
    color: var(--text-2);
  }

  @media (max-width: 599.9px) {
    summary {
      font-size: 16px;
      line-height: 24px;
      padding: 18px 0;
    }
    .answer {
      font-size: 14px;
      line-height: 22px;
    }
  }
</style>
