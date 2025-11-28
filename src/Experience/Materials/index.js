import { Color, ShaderMaterial, Vector3 } from 'three'
import matcap from './Shaders/Matcap.glsl?raw'
import ground from './Shaders/Ground.glsl?raw'
import { splitShader } from './Utils'

export const Matcap = new ShaderMaterial({
  uniforms: {
    lightDir: { value: new Vector3(1, 1, 1).normalize() },
    floorY: { value: 0.0 },
    baseColor: { value: new Color(0xffb07a) },
    shadowColor: { value: new Color(0x007dcf) }
  },
  ...splitShader(matcap)
})

export const Ground = new ShaderMaterial({
  uniforms: {
    uTop: { value: new Color(0xffd942).convertLinearToSRGB() },
    uMid: { value: new Color(0xffad42).convertLinearToSRGB() },
    uEnd: { value: new Color(0xe28b1b).convertLinearToSRGB() }
  },
  ...splitShader(ground)
})

export { MatGradient } from './Test2'
