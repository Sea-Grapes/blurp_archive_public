<script lang="ts">
  
	import favicon from '$lib/assets/favicon.svg';
  import './reset.css'

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
  <title>Blurp Tech</title>
</svelte:head>

{@render children?.()}
