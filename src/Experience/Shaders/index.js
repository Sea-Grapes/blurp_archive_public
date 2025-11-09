import { Color, ShaderMaterial, Vector3 } from 'three'
import matcap from './Matcap.glsl?raw'
import { splitShader } from './Utils'

export const Matcap = new ShaderMaterial({
  uniforms: {
    lightDir: { value: new Vector3(1, 1, 1).normalize() },
    floorY: { value: 0.0 },
    baseColor: { value: new Color(0xffb07a) },
    shadowColor: { value: new Color(0x007dcf) },
  },
  ...splitShader(matcap),
})
