<script module>
  import pre from './pre.svelte'
  import './prose.css'
  export { pre }
</script>

<script>
  import Seo from '$lib/comp/Seo.svelte'
  import Date from '$lib/comp/Date.svelte'
  import { titleCase } from 'title-case'
  
  let { metadata, children } = $props()

  let { title, date, desc } = parseMeta(metadata)
</script>

<Seo {title} {desc} />

<div class="x-auto">
  <header>
    <h1>
      {titleCase(title)}
    </h1>
    {#if date}
      <time><Date {date} /></time>
    {/if}
  </header>
  <article>
    {@render children?.()}
  </article>
</div>

<style>
  div {
    max-width: 54rem;
  }

  header {
    margin-bottom: 4rem;

    h1 {
      font-size: 2.5rem;
      font-weight: 700;
      letter-spacing: -0.05ch;
      color: var(--text);
      margin-block-end: 1.5rem;
    }
  }
</style>
