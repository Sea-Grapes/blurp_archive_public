import { app } from '@app'
import {
  color,
  dot,
  float,
  Fn,
  lightTargetDirection,
  max,
  mix,
  mul,
  normalWorld,
  positionGeometry,
  positionLocal,
  positionWorld,
  smoothstep,
  vec3
} from 'three/tsl'
import { MeshStandardNodeMaterial, NodeMaterial } from 'three/webgpu'

const test = Fn(() => {
  // const n = normalWorld
  // const l = vec3(0, 5, 1).normalize()

  // let dist = float(1).div(positionLocal.z.sub(positionWorld.z))
  const test = smoothstep(2, 0, positionWorld.y)
  return mix(color('#56abff'), color('#a3f384'), test)
  // return dot(n, l)
})()

const mat = new NodeMaterial()
mat.colorNode = test

export const TestMaterial = mat
