import { app } from '@app'
import { color, lights, mix, positionLocal, remap } from 'three/tsl'
import { NodeMaterial } from 'three/webgpu'


export const MatGradient = new NodeMaterial()

const c0 = color('#ffffff')
const c1 = color('#0be7ff')

const worldGradient = remap(positionLocal.y, -1, 1, 0, 1)
MatGradient.fragmentNode = mix(c1, c0, worldGradient)
