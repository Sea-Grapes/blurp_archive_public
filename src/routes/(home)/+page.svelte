<script lang='ts'>
  import { exp } from "$exp"
  import { onMount } from "svelte"

  let canvas: HTMLCanvasElement

  onMount(() => {
    exp.start(canvas)
  })
</script>

<canvas bind:this={canvas}></canvas>

<style>
  canvas {
    width: 100dvw;
    height: 100dvh;
  }
</style>