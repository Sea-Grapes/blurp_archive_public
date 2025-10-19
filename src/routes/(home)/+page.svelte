<script lang='ts'>
  import { onMount } from "svelte"
  import { scene } from "./main"

  let canvas: HTMLCanvasElement

  onMount(() => {
    scene(canvas)
  })
</script>

<canvas bind:this={canvas}></canvas>

<style>
  canvas {
    width: 100dvw;
    height: 100dvh;
  }
</style>