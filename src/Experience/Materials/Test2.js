import { app } from '@app'
import {
  color,
  dot,
  lightPosition,
  lights,
  lightTargetDirection,
  lightTargetPosition,
  mix,
  normalLocal,
  positionLocal,
  remap,
  vec3
} from 'three/tsl'
import { NodeMaterial } from 'three/webgpu'

export function MatGradient() {
  const mat = new NodeMaterial()

  // const test = lightTargetDirection(app.li_dir).xyz
  // const test = vec3(8, 10, 0).normalize()
  const test = lightPosition(app.li_dir).xyz.normalize()

  console.log(test)

  const c0 = color('#ffffff')
  const c1 = color('#0be7ff')

  const worldGradient = remap(dot(normalLocal, test), -1, 1, 0, 1)
  mat.fragmentNode = mix(c1, c0, worldGradient)

  return mat
}

// app.onMount(() => {
//   let test = lightTargetDirection(app.li_dir)
//   console.log(test)
// })
