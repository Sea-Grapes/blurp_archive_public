import { app } from '@app'
import {
  color,
  dot,
  float,
  Fn,
  lights,
  lightTargetDirection,
  max,
  mix,
  mul,
  normalWorld,
  positionGeometry,
  positionLocal,
  positionWorld,
  remap,
  shadow,
  smoothstep,
  vec3
} from 'three/tsl'
import { MeshStandardNodeMaterial, NodeMaterial } from 'three/webgpu'

const customShading = Fn(() => {
  const normal = normalWorld
  const lightDir = vec3(1, 1, 0.5).normalize()

  const NdotL = normal.dot(lightDir)
  const remapped = remap(NdotL, -1, 1, 0.2, 1.0)

  shadow

  return remapped
})()

const test = Fn(() => {
  const test = smoothstep(1.5, -0.5, positionWorld.y)
  return mix(color('#ff5656'), color('#ffc966'), test)
})()

const mat = new NodeMaterial()
mat.fragmentNode = test
// mat.lightsNode

export const TestMaterial = mat
