import { app } from '@app'
import { v3 } from '@app/Utils'
import { ColliderDesc } from '@dimforge/rapier3d'
import { Color, Mesh, PlaneGeometry } from 'three'
import { uniform, positionWorld, smoothstep, mix, vec3 } from 'three/tsl'
import { MeshStandardNodeMaterial } from 'three/webgpu'

const uTop = uniform(new Color('#ffd942'))
const uMid = uniform(new Color('#ffad42'))
const uEnd = uniform(new Color('#e28b1b'))

const uMinHeight = uniform(0)
const uMaxHeight = uniform(1)

const height01 = smoothstep(uMinHeight, uMaxHeight, positionWorld.y)

const bottomToMid = smoothstep(0, 0.5, height01)
const midToTop = smoothstep(0.5, 1, height01)

const bottomMid = mix(uEnd, uMid, bottomToMid)
const finalColor = mix(bottomMid, uTop, midToTop)

const Ground = new MeshStandardNodeMaterial({
  colorNode: vec3(finalColor),
  roughness: 1,
  metalness: 0
})

Ground.uniforms = {
  uTop,
  uMid,
  uEnd,
  uMinHeight,
  uMaxHeight
}

export class Terrain {
  constructor(startPos = v3(0, 0, 0)) {
    this.src = 'test.png'
    this.size = 10
    this.res = 10
    this.startPos = startPos
    this.setImage()
  }

  async setImage() {
    const img = await loadImage(this.src)
    const res = this.res

    const canvas = new OffscreenCanvas(res, res)
    const ctx = canvas.getContext('2d', { alpha: false })
    ctx.drawImage(img, 0, 0, res, res)

    const data = ctx.getImageData(0, 0, res, res).data

    this.threeData = new Float32Array(res * res)
    for (let i = 1, j = 0; i < data.length; i += 4, j++) {
      this.threeData[j] = data[i] / 255
    }

    this.physicsData = new Float32Array(res * res)
    for (let y = 0; y < res; y++) {
      for (let x = 0; x < res; x++) {
        this.physicsData[x * res + y] = this.threeData[y * res + x]
      }
    }

    this.setGeometry()
    this.setMesh()
    this.setCollider()
    this.setDebug()
  }

  setGeometry() {
    this.geometry = new PlaneGeometry(this.size, this.size, this.res - 1, this.res - 1)

    for (let i = 0; i < this.geometry.attributes.position.count; i++) {
      this.geometry.attributes.position.setZ(i, this.threeData[i])
    }

    this.geometry.computeVertexNormals()
  }

  setMesh() {
    this.mesh = new Mesh(this.geometry, Ground)
    this.mesh.rotation.x = -Math.PI / 2
    this.mesh.position.copy(this.startPos)
    app.scene.add(this.mesh)
  }

  setCollider() {
    this.collider = ColliderDesc.heightfield(this.res - 1, this.res - 1, this.physicsData, {
      x: this.size,
      y: 1,
      z: this.size
    }).setTranslation(...this.startPos.toArray())

    app.physics.createCollider(this.collider)
  }

  setDebug() {
    if (!app.debug) return

    const f = app.pane.addFolder({
      title: '🌱 Terrain',
      expanded: false
    })

    app.options.terrain = {
      top: '#ffd942',
      middle: '#ffad42',
      bottom: '#e28b1b',
      minHeight: 0,
      maxHeight: 1
    }

    f.addBinding(app.options.terrain, 'top').on('change', (ev) => {
      Ground.uniforms.uTop.value.set(ev.value).convertLinearToSRGB()
    })

    f.addBinding(app.options.terrain, 'middle').on('change', (ev) => {
      Ground.uniforms.uMid.value.set(ev.value).convertLinearToSRGB()
    })

    f.addBinding(app.options.terrain, 'bottom').on('change', (ev) => {
      Ground.uniforms.uEnd.value.set(ev.value).convertLinearToSRGB()
    })

    f.addBinding(app.options.terrain, 'minHeight', { min: -5, max: 5 }).on('change', (ev) => {
      Ground.uniforms.uMinHeight.value = ev.value
    })

    f.addBinding(app.options.terrain, 'maxHeight', { min: -5, max: 5 }).on('change', (ev) => {
      Ground.uniforms.uMaxHeight.value = ev.value
    })
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.src = src
    img.onload = () => resolve(img)
    img.onerror = reject
  })
}
