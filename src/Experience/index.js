import { Clock, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { Subset } from './Subset'
import { World } from '@dimforge/rapier3d'
import CameraControls from 'camera-controls'
import { v3 } from './Utils'
import { Pane } from 'tweakpane'

export const exp = new (class {
  start(canvas) {
    if (!canvas) location.reload()
    this.canvas = canvas

    this.setDebug()
    this.setRenderer()
    this.setPhysics()
    this.setCamera()
    this.setDraw()
  }

  setDebug() {
    this.params = {
      colliders: false,
    }
    this.pane = new Pane({
      title: 'Blurp Tech',
    })

    this.debug = {}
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
    this.world = new World({ x: 0.0, y: -9.81, z: 0.0 })
    this.bodies = new Set()
    this.clock = new Clock()

    this.pane.addBinding(this.params, 'colliders')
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
      this.draw()
    }).observe(this.canvas)
  }

  setDraw() {
    this.three.setAnimationLoop(() => this.draw())
  }

  draw() {
    const dt = Math.min(this.clock.getDelta(), 0.1)
  }
})()
