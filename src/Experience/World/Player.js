import { app } from '@app'
import { Body } from './Body'
import { CapsuleGeometry, Mesh, MeshStandardMaterial, Quaternion, Vector2, Vector3 } from 'three'
import { Ball, ColliderDesc, RigidBodyDesc } from '@dimforge/rapier3d'
import { v2, v3 } from '@app/Utils'
import { degToRad, radToDeg } from 'three/src/math/MathUtils.js'

export class Player extends Body {
  constructor() {
    super({
      mesh: new Mesh(new CapsuleGeometry(0.25, 0.4), new MeshStandardMaterial({ color: 0xabcdef })),
      rb: RigidBodyDesc.dynamic(),
      collider: ColliderDesc.capsule(0.2, 0.25)
    })

    this.mesh.castShadow = true

    this.setInput()

    this.rb.setTranslation(v3(0, 5, 0), false)
    this.rb.lockRotations(true)
    this.rb.setGravityScale(1.5, true)

    this.can_jump = true
  }

  setInput() {
    this.input = {
      w: false,
      a: false,
      s: false,
      d: false,
      space: false,
      get vector() {
        let h = 0 + (this.a && -1) + (this.d && 1)
        let v = 0 + (this.w && -1) + (this.s && 1)

        return v2(h, v).normalize()
      }
    }

    addEventListener('keydown', (e) => {
      const { key } = e

      if (key in this.input) {
        this.input[key] = true
      }
      if (key === ' ') {
        this.input['space'] = true
      }
    })

    addEventListener('keyup', (e) => {
      const { key } = e

      if (key in this.input) {
        this.input[key] = false
      }
      if (key === ' ') {
        this.input['space'] = false
      }
    })
  }

  tick() {
    const rayOrigin = this.rb.translation()
    const hit = app.physics.castShape(
      rayOrigin,
      new Quaternion(0, 0, 0, 1),
      new Vector3(0, -1, 0),
      new Ball(0.24),
      0,
      0.3,
      true,
      undefined,
      undefined,
      this.collider
    )

    let pre_vel = this.rb.linvel()
    this.can_jump = hit !== null && pre_vel.y <= 0.1

    if (this.input.space && this.can_jump) {
      this.can_jump = false
      this.rb.applyImpulse(v3(0, 1, 0), true)
      console.log('applying impulse')
    }

    let vel = this.rb.linvel()
    let move = this.input.vector.multiplyScalar(5)
    // Todo: eval if input.y is flipped
    move.rotateAround(new Vector2(0, 0), -app.controls.azimuthAngle)

    vel.x = move.x
    vel.z = move.y
    this.rb.setLinvel(vel, true)
  }

  draw() {
    let pos = this.rb.translation()

    let moving = v3().copy(this.rb.linvel())
    if (moving.length() > 0.1) {
      app.controls.moveTo(pos.x, pos.y, pos.z, true)
    }
  }
}
