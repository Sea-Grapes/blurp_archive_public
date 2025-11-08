import {
  Clock,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  WebGLRenderer,
} from 'three'
import { Subset } from './Subset'
import { World } from '@dimforge/rapier3d'
import CameraControls from 'camera-controls'
import { v3 } from './Utils'
import { Pane } from 'tweakpane'
import { degToRad } from 'three/src/math/MathUtils.js'
import { PhysicsDebug } from './Debug'

export const app = new (class {
  start(canvas) {
    if (!canvas) location.reload()
    this.canvas = canvas

    this.setDebug()
    this.setRenderer()
    this.setPhysics()
    this.setCamera()
    this.setTick()
    this.setTempWorld()
  }

  setDebug() {
    window.app = this

    this.options = {
      colliders: false,
    }
    this.pane = new Pane({
      title: 'Blurp Tech',
    })

  }

  setRenderer() {
    this.scene = new Scene()
    this.three = new WebGLRenderer({ canvas: this.canvas, antialias: true })
    this.three.setPixelRatio(devicePixelRatio)
    this.three.setClearColor(0xffffff)
    this.three.shadowMap.enabled = true
    if ('__THREE__' in window) {
      delete window.__THREE__
    }
  }

  setPhysics() {
    this.physics = new World({ x: 0.0, y: -9.81, z: 0.0 })
    this.bodies = new Set()
    this.clock = new Clock()

    this.physicsDebug = new PhysicsDebug()
    this.pane.addBinding(this.options, 'colliders') // Todo: move to Debug class
  }

  setCamera() {
    CameraControls.install({ THREE: Subset })
    this.camera = new PerspectiveCamera(40, innerWidth / innerHeight, 1, 200)
    const startPos = v3(5, 4, 5)
    this.camera.position.copy(startPos)

    this.controls = new CameraControls(this.camera, this.canvas)
    this.controls.mouseButtons.left = CameraControls.ACTION.SCREEN_PAN
    this.controls.mouseButtons.right = CameraControls.ACTION.ROTATE
    this.controls.minDistance = startPos.length()
    this.controls.maxDistance = this.controls.minDistance + 7

    new ResizeObserver(() => {
      const width = this.canvas.clientWidth,
        height = this.canvas.clientHeight

      this.three.setSize(width, height, false)
      this.camera.aspect = width / height
      this.camera.updateProjectionMatrix()
      this.tick()
    }).observe(this.canvas)
  }

  setTick() {
    this.three.setAnimationLoop(() => this.tick())
  }

  tick() {
    const dt = Math.min(this.clock.getDelta(), 0.1)
    this.controls.update(dt)
    this.physics.timestep = dt
    this.physics.step()
    this.physicsDebug.update()

    this.bodies.forEach((body) => {
      if (body.tick) body.tick()
    })

    this.bodies.forEach((body) => {
      if (body.mesh && body.rb) {
        body.mesh.position.copy(body.rb.translation())
        body.mesh.quaternion.copy(body.rb.rotation())
      }
      if (body.draw) body.draw()
    })
    this.three.render(this.scene, this.camera)
  }

  setTempWorld() {
    DirectionalLight
    const li_base = new HemisphereLight(0xffffff, 0x8d8d8d, 3)
    this.scene.add(li_base)
    const li_dir = new DirectionalLight(0xffffff, 3)
    li_dir.position.set(5, 10, 5)
    li_dir.intensity = 0.4
    li_dir.castShadow = true
    this.scene.add(li_dir)

    const mat_base = new MeshStandardMaterial({ color: 0x43b4fa })
    const base = new Mesh(new PlaneGeometry(50, 50, 1, 1), mat_base)
    base.rotation.x = degToRad(-90)
    base.position.y = -0.1
    this.scene.add(base)
  }
})()
