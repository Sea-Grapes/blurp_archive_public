<script lang="ts">
  import { app } from '@app'
  import { onMount } from 'svelte'

  let canvas: HTMLCanvasElement

  onMount(() => {
    app.start(canvas)
  })
</script>

<canvas bind:this={canvas}></canvas>

<style>
  canvas {
    width: 100dvw;
    height: 100dvh;
  }
</style>
