import { app } from '@app'

export class Body {
  constructor({ rb, collider, mesh } = {}, callback) {
    if (rb) this.rb = app.physics.createRigidBody(rb)
    if (collider) this.collider = app.physics.createCollider(collider, this.rb)
    if (mesh) {
      this.mesh = mesh
      app.scene.add(this.mesh)
    }
    app.bodies.add(this)
    if (callback) callback(this)
  }
}
