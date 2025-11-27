import { normalWorld, vec3, dot, mul, color, max } from 'three/tsl'
import { MeshStandardNodeMaterial } from 'three/webgpu'

const n = normalWorld
const l = vec3(0, 5, 1).normalize()
const test = max(dot(n, l), 0)

const mat = new MeshStandardNodeMaterial()
mat.colorNode = mul(color(0xffffff), test)

export const TestMaterial = mat
