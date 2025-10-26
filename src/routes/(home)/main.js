import CameraControls from 'camera-controls'
import {
  BoxGeometry,
  CapsuleGeometry,
  Clock,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/Addons.js'
import { subsetOfTHREE } from './camera'

import {
  Collider,
  ColliderDesc,
  HalfSpace,
  RigidBody,
  RigidBodyDesc,
  World,
} from '@dimforge/rapier3d'
import { degToRad } from 'three/src/math/MathUtils.js'

export async function scene(canvas) {
  const v3 = (x = 0, y = x, z = x) => new Vector3(x, y, z)
  const v2 = (x = 0, y = x) => new Vector2(x, y)

  window.v3 = v3
  window.v2 = v2

  CameraControls.install({ THREE: subsetOfTHREE })

  const scene = new Scene()
  const three = new WebGLRenderer({ canvas, antialias: true })
  three.setPixelRatio(devicePixelRatio)
  three.setClearColor(0xffffff)
  three.shadowMap.enabled = true
  if ('__THREE__' in window) {
    delete window.__THREE__
  }

  const clock = new Clock()
  const camera = new PerspectiveCamera(40, innerWidth / innerHeight, 1, 200)
  let cam_start_pos = v3(5, 4, 5)
  camera.position.copy(cam_start_pos)

  const controls = new CameraControls(camera, canvas)
  controls.mouseButtons.left = CameraControls.ACTION.SCREEN_PAN
  controls.mouseButtons.right = CameraControls.ACTION.SCREEN_PAN
  controls.minDistance = cam_start_pos.length()
  controls.maxDistance = controls.minDistance + 7

  for (const attr of canvas.attributes) {
    if (attr.name.startsWith('data-')) {
      canvas.removeAttribute(attr.name)
    }
  }
  // Todo: mobile touches
  new ResizeObserver(() => {
    let width = canvas.clientWidth,
      height = canvas.clientHeight

    three.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    frame()
  }).observe(canvas)

  const world = new World({ x: 0.0, y: -9.81, z: 0.0 })
  const bodies = new Set()

  class Body {
    constructor({ rb, collider, mesh } = {}, callback) {
      if (rb) this.rb = world.createRigidBody(rb)
      if (collider) this.collider = world.createCollider(collider, this.rb)
      if (mesh) {
        this.mesh = mesh
        scene.add(this.mesh)
      }
      bodies.add(this)
      if (callback) callback(this)
    }
  }

  const gltf = new GLTFLoader()

  const li_base = new HemisphereLight(0xffffff, 0x8d8d8d, 3)
  scene.add(li_base)

  const li_dir = new DirectionalLight(0xffffff, 3)
  li_dir.position.set(5, 10, 5)
  li_dir.intensity = 0.4
  li_dir.castShadow = true
  scene.add(li_dir)

  let water = new Mesh(
    new PlaneGeometry(50, 50, 1, 1),
    new MeshStandardMaterial({ color: 0x03c6fc })
  )
  water.rotation.x = degToRad(-90)
  water.position.y = -0.5
  scene.add(water)

  const player = new (class extends Body {
    constructor() {
      super({
        mesh: new Mesh(
          new CapsuleGeometry(0.25, 0.4),
          new MeshStandardMaterial({ color: 0xabcdef })
        ),
        rb: RigidBodyDesc.dynamic(),
        collider: ColliderDesc.capsule(0.2, 0.25),
      })

      this.rb.setTranslation(v3(0, 1, 0), false)
      this.rb.lockRotations(true)

      this.can_jump = true

      // world.onColliderBeginContact(this.collider, ground_tmp.collider, () => {
      //   this.can_jump = true
      // })
    }

    update() {
      if (input.space && this.can_jump) {
        this.can_jump = false
        this.rb.applyImpulse(v3(0, 0.8, 0), true)
      }

      let vel = this.rb.linvel()
      let move = input.vector.multiplyScalar(5)
      move.rotateAround(new Vector2(0, 0), degToRad(-45))

      vel.x = move.x
      vel.z = move.y
      this.rb.setLinvel(vel, true)
    }

    draw() {
      let pos = this.rb.translation()
      if (input.vector.length() > 0) {
        controls.moveTo(pos.x, pos.y, pos.z, true)
      }
      // controls.moveTo(v3().copy(this.rb.translation()))
    }
  })()

  window.player = player

  const input = {
    w: false,
    a: false,
    s: false,
    d: false,
    space: false,
    get vector() {
      let h = 0 + (this.a && -1) + (this.d && 1)
      let v = 0 + (this.w && -1) + (this.s && 1)

      return v2(h, v).normalize()
    },
  }

  addEventListener('keydown', (e) => {
    const { key } = e

    if (key in input) {
      input[key] = true
    }
    if (key === ' ') {
      input['space'] = true
    }
  })

  addEventListener('keyup', (e) => {
    const { key } = e

    if (key in input) {
      input[key] = false
    }
    if (key === ' ') {
      input['space'] = false
    }
  })

  const ground_tmp = new Body({
    collider: new ColliderDesc(new HalfSpace(new Vector3(0, 1, 0))),
  })

  class BoxTest extends Body {
    constructor(pos = v3(0, 5, 0)) {
      super({
        mesh: new Mesh(
          new BoxGeometry(1, 1, 1),
          new MeshStandardMaterial({ color: 0xff0000 })
        ),
        rb: RigidBodyDesc.dynamic(),
        collider: ColliderDesc.cuboid(0.5, 0.5, 0.5),
      })

      this.rb.setTranslation(pos, false)
    }
  }

  new BoxTest(v3(2, 2, -5))
  // ground_tmp.collider.setTranslation(v3(0, 0, 0))

  gltf.load('scene_2.glb', (glb) => {
    scene.add(glb.scene)
    glb.scene.traverse((node) => {
      if (node.name === 'terrain') {
        node.receiveShadow = true
      }
    })
  })

  gltf.load('scene_1.glb', (glb) => {
    scene.add(glb.scene)
    glb.scene.traverse((node) => {
      if (node.type === 'Mesh') {
        node.castShadow = true
      }
    })
  })

  // --- constants for fixed-step physics ---
  const PHYSICS_DT = 1 / 60
  let accumulator = 0
  let lastTime = performance.now()

  // --- main render loop ---
  const frame = () => {
    const now = performance.now()
    const dt = (now - lastTime) / 1000
    lastTime = now
    accumulator += dt

    // Step physics at fixed timestep(s)
    while (accumulator >= PHYSICS_DT) {
      bodies.forEach((body) => {
        if (!body.rb) return

        // Initialize prev/curr if missing (first frame)
        if (!body.prevPos) body.prevPos = new Vector3()
        if (!body.currPos) body.currPos = new Vector3()
        if (!body.prevRot) body.prevRot = new Quaternion()
        if (!body.currRot) body.currRot = new Quaternion()

        // Shift current → previous
        body.prevPos.copy(body.currPos)
        body.prevRot.copy(body.currRot)
      })

      // --- step the physics world ---
      world.step()

      // Update each body’s current transform and run update() logic
      bodies.forEach((body) => {
        if (body.update) body.update()
        if (body.rb) {
          const t = body.rb.translation() // Rapier vector
          const r = body.rb.rotation() // Rapier quaternion

          // Convert Rapier vectors/quaternions to Three.js
          body.currPos.set(t.x, t.y, t.z)
          body.currRot.set(r.x, r.y, r.z, r.w)
        }
      })

      accumulator -= PHYSICS_DT
    }

    // --- compute interpolation factor (0 → 1 between physics frames) ---
    const alpha = accumulator / PHYSICS_DT

    // --- render interpolation ---
    bodies.forEach((body) => {
      if (!body.rb || !body.mesh) return

      // Fallback if missing history
      if (!body.prevPos || !body.currPos) {
        body.mesh.position.copy(body.rb.translation())
        body.mesh.quaternion.copy(body.rb.rotation())
        return
      }

      // Lerp position
      body.mesh.position.lerpVectors(body.prevPos, body.currPos, alpha)

      // Slerp rotation
      body.mesh.quaternion.slerpQuaternions(body.prevRot, body.currRot, alpha)

      if (body.draw) body.draw()
    })

    controls.update(dt)
    three.render(scene, camera)
    requestAnimationFrame(frame)
  }

  frame()
}
