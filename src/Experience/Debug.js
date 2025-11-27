import { app } from '@app'
import {
  LineBasicNodeMaterial,
  BufferAttribute,
  BufferGeometry,
  LineSegments,
  Float32BufferAttribute
} from 'three/webgpu'

export class PhysicsDebug {
  constructor() {
    this.geometry = new BufferGeometry()
    this.geometry.setAttribute('position', new Float32BufferAttribute([], 3))
    this.geometry.setAttribute('color', new Float32BufferAttribute([], 4))

    this.material = new LineBasicNodeMaterial({ vertexColors: true })
    this.segments = new LineSegments(this.geometry, this.material)
    this.segments.frustumCulled = false
    // this.segments.renderOrder = 999
    app.scene.add(this.segments)

    app.pane.addBinding(app.options, 'colliders').on('change', (e) => {
      this.segments.visible = e.value
    })

    app.onTick(() => this.update())
  }

  update() {
    if (app.options.colliders) {
      this.buffers = app.physics.debugRender()
      this.geometry.setAttribute('position', new BufferAttribute(this.buffers.vertices, 3))
      this.geometry.setAttribute('color', new BufferAttribute(this.buffers.colors, 4))
    }
  }
}
