import CameraControls from 'camera-controls'
import {
  CapsuleGeometry,
  Clock,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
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

const v3 = (x: number = 0, y: number = x, z: number = x) => new Vector3(x, y, z)

export async function scene(canvas: HTMLCanvasElement) {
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
  const bodies = new Set<Body>()

  interface BodyOpt {
    rb?: RigidBodyDesc
    collider?: ColliderDesc
    mesh?: Mesh
  }

  class Body {
    rb?: RigidBody
    collider?: Collider
    mesh?: Mesh

    constructor(
      { rb, collider, mesh }: BodyOpt = {},
      callback?: (body: Body) => void
    ) {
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
        rb: RigidBodyDesc.kinematicPositionBased(),
        collider: ColliderDesc.capsule(0.2, 0.25),
      })

      this.rb?.setTranslation(v3(0, 1, 0), false)
    }
  })()

  const ground_tmp = new Body({
    collider: new ColliderDesc(new HalfSpace(new Vector3(0, 1, 0))),
  })
  // ground_tmp.collider?.setTranslation(v3(0, 0, 0))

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

  const frame = () => {
    const dt = clock.getDelta()
    controls.update(dt)
    world.step()
    bodies.forEach((body) => {
      if (body.mesh && body.rb) {
        body.mesh.position.copy(body.rb.translation())
        body.mesh.quaternion.copy(body.rb.rotation())
      }
    })
    three.render(scene, camera)
  }

  three.setAnimationLoop(frame)
}
