<script>
  import Date from '$lib/Date.svelte'
  import Head from '$lib/Head.svelte'
  let { data } = $props()

  const { posts } = data
</script>

<Head />

<header class="x-auto">
  <h1>Blog Posts</h1>
  <p>
    Welcome to my blog! Here you can read (hopefully) interesting posts about a bunch of random
    stuff.
  </p>
  <a href="/">Go home</a>
</header>

<section class="x-auto">
  {#each posts as post}
    <a href={post.url}>
      <h1>{post.title}</h1>
      <Date date={post.date} />
    </a>
  {/each}
</section>

<style>
  header {
    max-width: 30rem;
    text-align: center;

    h1 {
      font-size: 3rem;
      font-weight: 700;
      letter-spacing: -0.075ch;
      margin-bottom: 1rem;
    }
  }

  section {
    max-width: 60rem;
    display: grid;
    gap: 0.125rem;

    a {
      padding: 0.5rem;
      border-radius: 0.5rem;
      transition: background-color 0.2s;

      h1 {
        font-size: 1.125rem;
        font-weight: 700;
      }

      &:hover {
        background-color: var(--bg-1);
      }

      @media (width >=56rem) {
        display: flex;
        justify-content: space-between;
      }
    }
  }
</style>
