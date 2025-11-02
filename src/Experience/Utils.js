import { Vector2, Vector3 } from 'three'

export const v3 = (x = 0, y = x, z = x) => new Vector3(x, y, z)
export const v2 = (x = 0, y = x) => new Vector2(x, y)
