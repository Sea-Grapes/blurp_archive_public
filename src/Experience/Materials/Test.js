import { app } from '@app'
import { color, dot, Fn, lightTargetDirection, max, mul, normalWorld, vec3 } from 'three/tsl'
import { MeshStandardNodeMaterial } from 'three/webgpu'

const test = Fn(() => {
  const n = normalWorld
  const l = vec3(0, 5, 1).normalize()

  return max(dot(n, l), 0)
})()

const mat = new MeshStandardNodeMaterial()
mat.colorNode = mul(color(0xffffff), test)

export const TestMaterial = mat
