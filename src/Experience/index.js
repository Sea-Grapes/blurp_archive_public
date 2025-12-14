import { ColliderDesc, HalfSpace, RigidBodyDesc, World } from '@dimforge/rapier3d'
import CameraControls from 'camera-controls'
import {
  BoxGeometry,
  CameraHelper,
  Clock,
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  WebGLRenderer
} from 'three'
import { degToRad } from 'three/src/math/MathUtils.js'
import { Pane } from 'tweakpane'
import { PhysicsDebug } from './Debug'
import { Subset } from './Subset'
import { Signal, v3 } from './Utils'
import { Body } from './World/Body'
import { Player } from './World/Player'
import { Terrain } from './World/Terrain'
import { WebGPURenderer } from 'three/webgpu'
import { Mat2 } from './Materials/Test'
import { MatGradient } from './Materials'

export const app = new (class {
  start(canvas) {
    if (!canvas) location.reload()
    this.canvas = canvas

    this.setLog()
    this.setData()
    this.setRenderer()
    this.setDebug()
    this.setPhysics()
    this.setCamera()
    this.setTick()
    this.setTempWorld()
  }

  stop() {
    this.three.setAnimationLoop(null)
    // delete window.app
    this.physics.free()
    this.three.dispose()
    this.controls.dispose()
    this.pane?.dispose()

    for (const key in app) {
      delete app[key]
    }

    // todo: eval null or delete
    // this.three = null
    // this.physics = null
  }

  setLog() {
    console.log(
      [
        '%cBlurp Tech :: Built with ❤️ by Sea Grapes',
        'NextJS sucks! SvelteKit rules!',
        'Come say hi at https://blurp.dev/chat frfr'
      ].join('\n'),
      'line-height: 1.5rem'
    )
    // console.warn = () => {}
  }

  setData() {
    this.onTick = Signal()
    this.onMount = Signal()
  }

  setDebug() {
    window.app = this
    window.v3 = v3

    // let hash = location.hash.slice(1)
    // if (!hash.startsWith('debug')) return
    // let data = new Set(location.hash.split('+'))

    let params = new URLSearchParams(location.search)
    if (!params.has('debug')) {
      this.debug = false
      return
    }
    this.debug = true

    this.options = {
      colliders: params.has('colliders') || false
    }
    this.pane = new Pane({
      title: 'Blurp Tech'
    })

    this.physicsDebug = new PhysicsDebug()
  }

  setRenderer() {
    this.scene = new Scene()
    this.three = new WebGPURenderer({
      canvas: this.canvas
      // antialias: true
      // powerPreference: 'high-performance'
    })
    // this.three.setPixelRatio(devicePixelRatio)
    this.three.setClearColor(0xffffff)
    this.three.shadowMap.enabled = true
    if ('__THREE__' in window) {
      // delete window.__THREE__
    }
  }

  setPhysics() {
    this.physics = new World({ x: 0.0, y: -9.81, z: 0.0 })
    this.bodies = new Set()
    this.clock = new Clock()
  }

  setCamera() {
    CameraControls.install({ THREE: Subset })
    this.camera = new PerspectiveCamera(40, innerWidth / innerHeight, 1, 200)
    const startPos = v3(5, 4, 5)
    this.camera.position.copy(startPos)

    this.controls = new CameraControls(this.camera, this.canvas)
    this.controls.mouseButtons.left = CameraControls.ACTION.SCREEN_PAN
    this.controls.mouseButtons.right = CameraControls.ACTION.SCREEN_PAN

    this.controls.minDistance = startPos.length()
    this.controls.maxDistance = this.controls.minDistance + 7

    let startAzi = this.controls.azimuthAngle
    let startPol = this.controls.polarAngle

    new ResizeObserver(() => {
      const width = this.canvas.clientWidth,
        height = this.canvas.clientHeight

      this.three.setSize(width, height, false)
      this.camera.aspect = width / height
      this.camera.updateProjectionMatrix()
      this.tick()
    }).observe(this.canvas)

    if (!app.debug) return

    this.options.camera = {
      rmb: 'SCREEN_PAN'
    }
    const f = this.pane.addFolder({
      title: '📷 Camera'
    })
    f.addBinding(this.options.camera, 'rmb', {
      options: {
        pan: 'SCREEN_PAN',
        rotate: 'ROTATE'
      }
    }).on('change', (e) => {
      this.controls.mouseButtons.right = CameraControls.ACTION[e.value]
    })
    f.addButton({
      title: 'reset',
      label: 'rotation'
    }).on('click', () => {
      this.controls.rotateTo(startAzi, startPol, true)
    })
  }

  setTick() {
    this.onMount.call()
    this.three.setAnimationLoop(() => this.tick())
  }

  tick() {
    // console.log('tick')

    const dt = Math.min(this.clock.getDelta(), 0.1)
    this.controls.update(dt)
    this.physics.timestep = dt
    this.physics.step()

    this.onTick.call(dt)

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
    const li_base = new HemisphereLight(0xffffff, 0x8d8d8d, 3)
    this.scene.add(li_base)
    const li_dir = new DirectionalLight(0xffffff, 3)
    li_dir.position.set(8, 10, 0)
    li_dir.intensity = 0.4
    li_dir.castShadow = true
    this.scene.add(li_dir)
    this.scene.add(li_dir.target)
    this.li_dir = li_dir

    const mat_base = new MeshStandardMaterial({ color: '#ededed' })
    const base = new Mesh(new PlaneGeometry(50, 50, 1, 1), mat_base)
    base.rotation.x = degToRad(-90)
    base.position.y = -0.001
    base.receiveShadow = true
    this.scene.add(base)
    new Body(
      {
        rb: RigidBodyDesc.dynamic().setTranslation(0, 5, 0),
        collider: ColliderDesc.cuboid(0.5, 0.5, 0.5),
        mesh: new Mesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: 0xff0000 }))
      },
      (body) => {
        body.mesh.castShadow = true
      }
    )

    new Body({
      collider: new ColliderDesc(new HalfSpace(v3(0, 1, 0)))
    })

    this.player = new Player()

    let mat_grad = MatGradient()
    let test = new Mesh(new SphereGeometry(), mat_grad)
    test.castShadow = true
    test.receiveShadow = true
    test.position.set(0, 1, -4)
    this.scene.add(test)

    new Body(
      {
        rb: RigidBodyDesc.dynamic().setTranslation(1, 1, 0),
        collider: ColliderDesc.cuboid(0.2, 0.2, 0.4),
        mesh: new Mesh(new BoxGeometry(0.4, 0.4, 0.8), mat_grad)
      },
      (body) => {
        body.mesh.castShadow = true
      }
    )

    // new Terrain()

    if (app.debug) {
      const sh = new CameraHelper(li_dir.shadow.camera)
      this.scene.add(sh)

      this.options.scene = {
        light_xy: { x: li_dir.position.x, y: li_dir.position.z },
        light_z: 10,
        ground_clr: '#' + mat_base.color.getHexString()
      }
      const f = this.pane.addFolder({
        title: '🧊 Scene'
      })
      f.addBinding(this.options.scene, 'light_xy', {
        x: { min: -20, max: 20 },
        y: { min: -20, max: 20 }
      }).on('change', (e) => {
        // console.log(e)
        li_dir.position.x = e.value.x
        li_dir.position.z = e.value.y
      })
      f.addBinding(this.options.scene, 'light_z', { min: 0, max: 20 }).on('change', (e) => {
        li_dir.position.y = e.value
      })
      f.addBinding(this.options.scene, 'ground_clr').on('change', (e) => {
        mat_base.color.set(e.value)
      })

      this.options.test = 1
      this.pane.addBinding(this.options, 'test', { min: -5, max: 10 }).on('change', (e) => {
        test.position.y = e.value
      })
    }
  }
})()
