<script>
  import { page } from "$app/state";
  
  let {
    title = null,
    desc = `The space for everything Blurp and Tech`
  } = $props()
  
  let url = page.url.origin + page.url.pathname

  if(!title && page.url.pathname.length > 1) {
    title = page.url.pathname.split('/').pop()
    title = title[0].toUpperCase() + title.slice(1)
  }
  
  title = title ? `${title} - Blurp Tech` : 'Blurp Tech'
</script>

<svelte:head>
  <title>{title}</title>
  <meta name='description' content={desc}>
  <meta name='author' content='Sea Grapes'>

  <meta property='og:title' content={title}>
  <meta property='og:description' content={desc}>
  <meta property="og:url" content={url}/>
</svelte:head>