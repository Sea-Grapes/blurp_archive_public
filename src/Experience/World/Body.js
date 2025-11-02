import { app } from '@app'

export class Body {
  constructor({ rb, collider, mesh } = {}, callback) {
    if (rb) this.rb = app.physics.createRigidBody(rb)
    if (collider) this.collider = app.physics.createCollider(collider, this.rb)
    if (mesh) {
      this.mesh = mesh
      scene.add(this.mesh)
    }
    bodies.add(this)
    if (callback) callback(this)
  }
}
