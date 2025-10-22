import CameraControls from 'camera-controls'
import {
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
  let rapier = await import('@dimforge/rapier3d')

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

  const material = new ShaderMaterial({
    uniforms: {
      waterThreshold: { value: -0.5 },
      waterAmplitude: { value: 0.3 },
      waterPower: { value: 5.0 },
    },
    vertexShader: `
      varying vec3 vWorldPosition;

      void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;

          gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
      `,
    fragmentShader: `
      varying vec3 vWorldPosition;

      void main() {
          float y = vWorldPosition.y;

          // Example: water threshold logic
          float waterThreshold = 0.3;
          float waterAmplitude = 0.3;
          float waterPower = 5.0;

          float t = clamp((waterThreshold - y) / waterAmplitude, 0.0, 1.0);
          float waterMix = pow(t * step(y, waterThreshold), waterPower);

          vec3 baseColor = vec3(0.6, 0.4, 0.2); // terrain brown
          vec3 waterColor = vec3(0.0, 0.8, 1.0); // water blue

          vec3 finalColor = mix(baseColor, waterColor, waterMix);

          gl_FragColor = vec4(finalColor, 1.0);
      }
      `,
  })

  let water = new Mesh(
    new PlaneGeometry(50, 50, 1, 1),
    material
    // new MeshStandardMaterial({ color: 0x03c6fc })
  )
  water.rotation.x = degToRad(-90)
  water.position.y = -0.5
  scene.add(water)

  gltf.load('scene_2.glb', (glb) => {
    scene.add(glb.scene)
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
