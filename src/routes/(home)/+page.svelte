<script lang="ts">
  import { app } from '@app'
  import { onMount } from 'svelte'

  let canvas: HTMLCanvasElement

  onMount(() => {
    app.start(canvas)
  })
</script>

<nav>
  <a href="/">home</a>
  <a href="/blog">blog</a>
</nav>

<canvas bind:this={canvas}></canvas>

<style>
  canvas {
    width: 100dvw;
    height: 100dvh;
  }

  nav {
    position: fixed;
  }
</style>
