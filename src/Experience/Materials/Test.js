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
  vec3,
  vec4
} from 'three/tsl'
import { MeshStandardNodeMaterial, NodeMaterial } from 'three/webgpu'

const shading_v1 = Fn(() => {
  const normal = normalWorld
  const lightDir = vec3(1, 1, 0.5).normalize()

  const NdotL = normal.dot(lightDir)
  const remapped = remap(NdotL, -1, 1, 0.2, 1)

  shadow

  return remapped
})()

const color_v1 = Fn(() => {
  const test = smoothstep(1.5, -0.5, positionWorld.y)
  return mix(color('#ff5656'), color('#ffc966'), test)
})()

export const Mat1 = new NodeMaterial()
Mat1.fragmentNode = color_v1.mul(shading_v1)
// mat.lightsNode

const shading_v2 = Fn(() => {
  const normal = normalWorld
  const lightDir = vec3(1, 1, 0.5).normalize()

  const NdotL = normal.dot(lightDir)

  const coreShadowEdgeLow = 0.2
  const coreShadowEdgeHigh = 1.5
  const remapped = remap(NdotL, -1, 1, coreShadowEdgeLow, coreShadowEdgeHigh)

  const shadowColor = color('#0be7ff') // warm brown shadow
  const lightColor = color('#ffffff')

  return mix(shadowColor, lightColor, remapped)
})()

// const bounce_v2 = Fn(() => {
//   const normal = normalWorld
//   const downVector = vec3(0, -1, 0)

//   const NdotDown = normal.dot(downVector).max(0)

//   const distanceToFloor = positionWorld.y.max(0)
//   const distanceFalloff = smoothstep(3, 0, distanceToFloor)

//   const bounceStrength = NdotDown.mul(distanceFalloff)
//   const bounceColor = color('#d4a574')

//   return bounceColor.mul(bounceStrength).mul(0.6)
// })()

const color_v2 = Fn(() => {
  const gradientFactor = smoothstep(1.5, -0.5, positionWorld.y)
  return mix(color('#ff5656'), color('#ffc966'), gradientFactor)
})()

export const Mat2 = new NodeMaterial()

// Apply shading, then ADD bounce light on top
Mat2.fragmentNode = Fn(() => {
  const baseColor = color_v2
  const shading = shading_v2
  // const bounce = bounce_v2

  // Multiply base color by shading, then ADD bounce
  // const shadedColor = baseColor.mul(shading)
  // const final = shadedColor.add(bounce)
  const final = shading.mul(baseColor)

  return vec4(final, 1.0)
})()
