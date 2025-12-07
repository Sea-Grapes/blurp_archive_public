import { app } from '@app'
import {
  color,
  dot,
  lights,
  lightTargetDirection,
  mix,
  normalLocal,
  positionLocal,
  remap,
  vec3
} from 'three/tsl'
import { NodeMaterial } from 'three/webgpu'

export const MatGradient = new NodeMaterial()

const c0 = color('#ffffff')
const c1 = color('#0be7ff')

const worldGradient = remap(dot(normalLocal, vec3(0, 1, 0)), -1, 1, 0, 1)
MatGradient.fragmentNode = mix(c1, c0, worldGradient)

// app.onMount(() => {
//   let test = lightTargetDirection(app.li_dir)
//   console.log(test)
// })
