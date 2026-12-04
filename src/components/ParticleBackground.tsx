import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { Line2 } from 'three/examples/jsm/lines/Line2.js'
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

const PARTICLE_COUNT = 15000
const LINE_COUNT = 530
const BASE_COLOR = new THREE.Color(0xffe8d6)
const ACCENT_COLOR = new THREE.Color(0xffffff)

export function ParticleBackground() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const width = window.innerWidth
    const height = window.innerHeight

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 400)
    camera.position.z = 80

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.8, 0.1, 1.0)
    composer.addPass(bloomPass)

    // 15,000 interactive particles
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const originals = new Float32Array(PARTICLE_COUNT * 3)
    const colors = new Float32Array(PARTICLE_COUNT * 3)

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3
      const x = (Math.random() - 0.5) * 180
      const y = (Math.random() - 0.5) * 120
      const z = (Math.random() - 0.5) * 120
      positions[i3] = originals[i3] = x
      positions[i3 + 1] = originals[i3 + 1] = y
      positions[i3 + 2] = originals[i3 + 2] = z
      colors[i3] = BASE_COLOR.r
      colors[i3 + 1] = BASE_COLOR.g
      colors[i3 + 2] = BASE_COLOR.b
    }

    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const particleMat = new THREE.PointsMaterial({
      size: 0.55,
      opacity: 0.45,
      transparent: true,
      blending: THREE.NormalBlending,
      vertexColors: true,
      depthWrite: false,
    })

    const points = new THREE.Points(particleGeo, particleMat)
    scene.add(points)

    // 530 energy lines moving forward in Z-space
    const lineMaterial = new LineMaterial({
      color: 0xffffff,
      linewidth: 0.005,
      opacity: 0.16,
      transparent: true,
      dashed: true,
      dashSize: 2,
      gapSize: 2,
      worldUnits: true,
      resolution: new THREE.Vector2(width, height),
    })

    const lines: { mesh: Line2; speed: number; geo: LineGeometry }[] = []
    for (let i = 0; i < LINE_COUNT; i++) {
      const geo = new LineGeometry()
      const x = (Math.random() - 0.5) * 180
      const y = (Math.random() - 0.5) * 120
      const len = 4 + Math.random() * 12
      geo.setPositions([x, y, 0, x, y, len])
      const mesh = new Line2(geo, lineMaterial)
      mesh.computeLineDistances()
      mesh.position.z = Math.random() * 200 - 140
      scene.add(mesh)
      lines.push({ mesh, speed: 0.25 + Math.random() * 0.55, geo })
    }

    const pointerNdc = new THREE.Vector2(9999, 9999)
    const raycaster = new THREE.Raycaster()
    const interactionPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
    const pointer3D = new THREE.Vector3(9999, 9999, 0)
    let pointerActive = false

    const handlePointerMove = (e: PointerEvent) => {
      pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1
      pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1
      pointerActive = true
    }

    const handleResize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      composer.setSize(w, h)
      bloomPass.resolution.set(w, h)
      lineMaterial.resolution.set(w, h)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('resize', handleResize)

    let rafId = 0
    const animate = () => {
      rafId = requestAnimationFrame(animate)

      if (pointerActive) {
        raycaster.setFromCamera(pointerNdc, camera)
        raycaster.ray.intersectPlane(interactionPlane, pointer3D)
      }

      const posAttr = particleGeo.attributes.position as THREE.BufferAttribute
      const colAttr = particleGeo.attributes.color as THREE.BufferAttribute

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3
        let px = positions[i3]
        let py = positions[i3 + 1]
        let pz = positions[i3 + 2]

        let mixFactor = 0
        if (pointerActive) {
          const dx = px - pointer3D.x
          const dy = py - pointer3D.y
          const dz = pz - pointer3D.z
          const distSq = dx * dx + dy * dy + dz * dz
          if (distSq < 400 && distSq > 0.0001) {
            const dist = Math.sqrt(distSq)
            const force = (20 - dist) * 0.04
            px += (dx / dist) * force
            py += (dy / dist) * force
            pz += (dz / dist) * force
            mixFactor = Math.min(0.4, (1 - dist / 20) * 0.4)
          }
        }

        // Spring back to original position
        px += (originals[i3] - px) * 0.05
        py += (originals[i3 + 1] - py) * 0.05
        pz += (originals[i3 + 2] - pz) * 0.05

        positions[i3] = px
        positions[i3 + 1] = py
        positions[i3 + 2] = pz

        colors[i3] = BASE_COLOR.r + (ACCENT_COLOR.r - BASE_COLOR.r) * mixFactor
        colors[i3 + 1] = BASE_COLOR.g + (ACCENT_COLOR.g - BASE_COLOR.g) * mixFactor
        colors[i3 + 2] = BASE_COLOR.b + (ACCENT_COLOR.b - BASE_COLOR.b) * mixFactor
      }

      posAttr.needsUpdate = true
      colAttr.needsUpdate = true

      for (const line of lines) {
        line.mesh.position.z += line.speed
        if (line.mesh.position.z > 90) {
          line.mesh.position.z = -140
        }
      }

      composer.render()
    }

    animate()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('resize', handleResize)
      particleGeo.dispose()
      particleMat.dispose()
      for (const line of lines) {
        line.geo.dispose()
      }
      lineMaterial.dispose()
      bloomPass.dispose()
      composer.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={containerRef} className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true" />
}
