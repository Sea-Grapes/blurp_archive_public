import {
  BoxGeometry,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three'

export async function scene(canvas: HTMLCanvasElement) {
  let scene = new Scene()
  let camera = new PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000)
  camera.rotation.order = 'YXZ'
  let three = new WebGLRenderer({ canvas, antialias: true })

  three.setPixelRatio(devicePixelRatio)
  three.setClearColor(0xffffff)
  canvas.removeAttribute('data-engine')
  if ('__THREE__' in window) {
    delete window.__THREE__
  }

  // Todo: implement LoadManager and render in-scene
  // import('@dimforge/rapier3d').then(RAPIER => {})
  let rapier = await import('@dimforge/rapier3d')

  camera.position.set(5, 5, 5)
  camera.lookAt(new Vector3(0, 0, 0))

  new ResizeObserver(() => {
    let width = canvas.clientWidth,
      height = canvas.clientHeight

    three.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    frame()
  }).observe(canvas)

  const li_base = new HemisphereLight(0xffffff, 0x8d8d8d, 3)
  scene.add(li_base)

  const li_dir = new DirectionalLight(0xffffff, 3)
  li_dir.position.set(5, 10, 5)
  li_dir.castShadow = true

  scene.add(
    new Mesh(
      new BoxGeometry(2, 2, 2),
      new MeshStandardMaterial({ color: 0xdddddd })
    )
  )

  const frame = () => {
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
