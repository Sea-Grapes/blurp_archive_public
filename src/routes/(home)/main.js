import CameraControls from 'camera-controls'
import {
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  Clock,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshNormalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/Addons.js'
import { subsetOfTHREE } from './camera'

import {
  Ball,
  Collider,
  ColliderDesc,
  HalfSpace,
  Ray,
  RigidBody,
  RigidBodyDesc,
  World,
} from '@dimforge/rapier3d'
import { degToRad } from 'three/src/math/MathUtils.js'

import glsl_ground from './ground.glsl?raw'

function splitShader(string) {
  let parts = string.split(/\/\/\s*@fragment/)

  return {
    vertexShader: parts[0],
    fragmentShader: parts[1],
  }
}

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
  // controls.mouseButtons.right = CameraControls.ACTION.SCREEN_PAN
  controls.mouseButtons.right = CameraControls.ACTION.ROTATE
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

  const mat_water = new MeshStandardMaterial({ color: '#03fcf0' })
  mat_water.opacity = 0.6
  mat_water.transparent = true
  let water = new Mesh(new PlaneGeometry(50, 50, 1, 1), mat_water)
  water.rotation.x = degToRad(-90)
  water.position.y = 0.5
  scene.add(water)

  const mat_base = new MeshStandardMaterial({ color: 0x43b4fa })
  let base = new Mesh(new PlaneGeometry(50, 50, 1, 1), mat_base)
  base.rotation.x = degToRad(-90)
  base.position.y = -0.1
  scene.add(base)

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

      this.rb.setTranslation(v3(0, 5, 0), false)
      this.rb.lockRotations(true)
      this.rb.setGravityScale(1.5, true)

      this.can_jump = true

      // world.onColliderBeginContact(this.collider, ground_tmp.collider, () => {
      //   this.can_jump = true
      // })
    }

    update() {
      const rayOrigin = this.rb.translation()
      const hit = world.castShape(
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

      // console.log(hit)

      let pre_vel = this.rb.linvel()
      this.can_jump = hit !== null && pre_vel.y <= 0.1

      // console.log(this.can_jump)

      if (input.space && this.can_jump) {
        this.can_jump = false
        this.rb.applyImpulse(v3(0, 1, 0), true)
        console.log('applying impulse')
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

      let moving = v3().copy(this.rb.linvel())
      if (moving.length() > 0.1) {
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

  const mat_normal = new MeshNormalMaterial()
  const mat_standard = new MeshStandardMaterial({ color: 0x888888 })

  const terrain_img = new Image()
  terrain_img.src = 'test.png'
  terrain_img.onload = () => {
    const terrain_res = 10
    const canvas = new OffscreenCanvas(terrain_res, terrain_res)
    const ctx = canvas.getContext('2d', { alpha: false })
    ctx.drawImage(terrain_img, 0, 0, terrain_res, terrain_res)
    const img_data = ctx.getImageData(0, 0, terrain_res, terrain_res).data

    const heights = new Float32Array(terrain_res ** 2)
    for (let i = 1, j = 0; i < img_data.length; i += 4, j++) {
      heights[j] = img_data[i] / 255
    }

    const phys_heights = new Float32Array(terrain_res ** 2)
    for (let y = 0; y < terrain_res; y++) {
      for (let x = 0; x < terrain_res; x++) {
        phys_heights[x * terrain_res + y] = heights[y * terrain_res + x]
      }
    }

    const geo = new PlaneGeometry(10, 10, terrain_res - 1, terrain_res - 1)
    for (let i = 0; i < geo.attributes.position.count; i++) {
      geo.attributes.position.setZ(i, heights[i])
    }
    geo.computeVertexNormals()

    // console.log(splitShader(glsl_ground))

    function gradient() {
      const canvas = new OffscreenCanvas(3, 1)
      const ctx = canvas.getContext('2d')

      const gradient = ctx.createLinearGradient(0, 0, 3, 0)
      gradient.addColorStop(0, '#2d5016') // dark green
      gradient.addColorStop(0.5, '#6b8e23') // olive green
      gradient.addColorStop(1, '#9cba7f') // light green
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, 3, 1)

      const grad_texture = new CanvasTexture(canvas)
      const mat = new MeshStandardMaterial({
        map: grad_texture,
      })

      return mat
    }

    let mat_gradient = gradient()

    const data = splitShader(glsl_ground)
    data.uniforms = {
      uTop: { value: new Color(0xffcd38).convertLinearToSRGB() },
      uMid: { value: new Color(0x43fac6).convertLinearToSRGB() },
      uEnd: { value: new Color(0x43b4fa).convertLinearToSRGB() },
    }
    const mat_shader = new ShaderMaterial(data)
    const mesh = new Mesh(geo, mat_shader)
    mesh.rotation.x = degToRad(-90)
    scene.add(mesh)

    // console.log(phys_heights)
    const collider = ColliderDesc.heightfield(
      terrain_res - 1,
      terrain_res - 1,
      phys_heights,
      { x: 10, y: 1, z: 10 }
    )
    world.createCollider(collider)
  }

  // gltf.load('scene_2.glb', (glb) => {
  //   scene.add(glb.scene)
  //   glb.scene.traverse((node) => {
  //     if (node.name === 'terrain') {
  //       node.receiveShadow = true
  //     }
  //   })
  // })

  gltf.load('scene_1.glb', (glb) => {
    scene.add(glb.scene)
    glb.scene.traverse((node) => {
      if (node.type === 'Mesh') {
        node.castShadow = true
      }
    })
  })

  const frame = () => {
    const dt = clock.getDelta()
    controls.update(dt)

    world.timestep = Math.min(dt, 0.1)
    world.step()

    bodies.forEach((body) => {
      if (body.update) body.update()
    })

    bodies.forEach((body) => {
      if (body.mesh && body.rb) {
        body.mesh.position.copy(body.rb.translation())
        body.mesh.quaternion.copy(body.rb.rotation())
      }
      if (body.draw) body.draw()
    })
    three.render(scene, camera)
  }

  three.setAnimationLoop(frame)

  // const physics_loop = () => {
  //   world.step()

  //   bodies.forEach((body) => {
  //     if (body.update) body.update()
  //   })

  //   setTimeout(physics_loop, 1000 / 60)
  // }
  // physics_loop()
}
