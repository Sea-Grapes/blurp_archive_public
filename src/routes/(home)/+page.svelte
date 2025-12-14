<script lang="ts">
  import { app } from '@app'
  import { onDestroy, onMount } from 'svelte'

  let canvas: HTMLCanvasElement

  onMount(() => {
    app.start(canvas)

    return () => app.stop()
  })

  // onDestroy(() => {
  //   app.stop()
  // })
</script>

<nav>
  <a href="/">Home</a>
  <a href="/blog">Blog</a>
  <a href="/projects">Projects</a>
  <a href="/about">About</a>
</nav>

<canvas bind:this={canvas}></canvas>

<style>
  canvas {
    width: 100dvw;
    height: 100dvh;
  }

  nav {
    position: fixed;
    display: flex;
    gap: 2ch;
  }
</style>
