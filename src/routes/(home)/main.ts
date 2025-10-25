import CameraControls from 'camera-controls'
import {
  CapsuleGeometry,
  Clock,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/Addons.js'
import { subsetOfTHREE } from './camera'

import { degToRad } from 'three/src/math/MathUtils.js'
import { World } from '@dimforge/rapier3d'

export async function scene(canvas: HTMLCanvasElement) {
  CameraControls.install({ THREE: subsetOfTHREE })

  const scene = new Scene()
  const three = new WebGLRenderer({ canvas, antialias: true })
  three.setPixelRatio(devicePixelRatio)
  three.setClearColor(0xffffff)
  three.shadowMap.enabled = true
  canvas.removeAttribute('data-engine')
  if ('__THREE__' in window) {
    delete window.__THREE__
  }

  const clock = new Clock()
  const camera = new PerspectiveCamera(40, innerWidth / innerHeight, 1, 200)
  // camera.position.copy(new Vector3(5, 4, 5).normalize().multiplyScalar(5))
  camera.position.set(5, 4, 5)
  const controls = new CameraControls(camera, canvas)
  controls.mouseButtons.left = CameraControls.ACTION.SCREEN_PAN
  controls.mouseButtons.right = CameraControls.ACTION.ROTATE
  controls.minDistance = 5
  // controls.maxDistance = 12
  // Todo: mobile touches

  // Todo: implement LoadManager and render in-scene
  // import('@dimforge/rapier3d').then(RAPIER => {})
  let world = new World({ x: 0.0, y: -9.81, z: 0.0 })

  new ResizeObserver(() => {
    let width = canvas.clientWidth,
      height = canvas.clientHeight

    three.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    frame()
  }).observe(canvas)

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

  let player = new Mesh(
    new CapsuleGeometry(0.25, 0.4),
    new MeshStandardMaterial({ color: 0xabcdef })
  )
  player.position.y = 2
  scene.add(player)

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
    // physics.step()
    // bodies.forEach((body) => {
    //   if (body.mesh && body.rb) {
    //     body.mesh.position.copy(body.rb.translation())
    //     body.mesh.quaternion.copy(body.rb.rotation())
    //   }
    // })
    three.render(scene, camera)
  }

  three.setAnimationLoop(frame)
}
