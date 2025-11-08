import { app } from '@app'
import { BufferAttribute, BufferGeometry, LineBasicMaterial, LineSegments } from 'three'
import { Pane } from 'tweakpane'

export class PhysicsDebug {
  constructor() {
    this.data = {}
    this.segments = new LineSegments(this.geometry, this.material)
    this.material = new LineBasicMaterial({ color: 0xff0000, vertexColors: true })
    this.geometry = new BufferGeometry()
  }

  update() {
    this.buffers = app.physics.debugRender()
    this.geometry.setAttribute('position', new BufferAttribute(this.buffers.vertices, 3))
    this.geometry.setAttribute('color', new BufferAttribute(this.buffers.colors, 4))
  }
}
