'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

interface SkillCubeProps {
  color: string
  logo?: string
  size?: number
  logoScale?: number
}

/**
 * Creates a canvas texture from an image URL (SVG/PNG).
 * The logo is drawn centered on a transparent canvas, tinted to match the cube color.
 */
function createLogoTexture(
  logoUrl: string,
  color: THREE.Color,
  canvasSize: number = 256
): Promise<THREE.CanvasTexture> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvasSize
    canvas.height = canvasSize
    const ctx = canvas.getContext('2d')!

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvasSize, canvasSize)

      // Draw logo centered with padding
      const padding = canvasSize * 0.18
      const drawSize = canvasSize - padding * 2
      ctx.drawImage(img, padding, padding, drawSize, drawSize)

      const texture = new THREE.CanvasTexture(canvas)
      texture.needsUpdate = true
      resolve(texture)
    }
    img.onerror = () => {
      // Fallback: draw a colored circle
      ctx.clearRect(0, 0, canvasSize, canvasSize)
      ctx.fillStyle = `rgba(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)}, 0.3)`
      ctx.beginPath()
      ctx.arc(canvasSize / 2, canvasSize / 2, canvasSize * 0.3, 0, Math.PI * 2)
      ctx.fill()
      const texture = new THREE.CanvasTexture(canvas)
      texture.needsUpdate = true
      resolve(texture)
    }
    img.src = logoUrl
  })
}

export function SkillCube({ color, logo, size = 160, logoScale = 2.0 }: SkillCubeProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const animationIdRef = useRef(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // Scene
    const scene = new THREE.Scene()

    // Perspective camera for true 3D
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
    camera.position.set(2.8, 2.2, 2.8)
    camera.lookAt(0, 0, 0)

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(size, size)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)
    rendererRef.current = renderer

    const threeColor = new THREE.Color(color)
    const disposables: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[] = []

    // --- Solid cube with semi-transparent faces ---
    const cubeGeometry = new THREE.BoxGeometry(1.6, 1.6, 1.6)
    const cubeMaterial = new THREE.MeshStandardMaterial({
      color: threeColor,
      emissive: threeColor,
      emissiveIntensity: 0.15,
      transparent: true,
      opacity: 0.12,
      roughness: 0.3,
      metalness: 0.8,
      side: THREE.DoubleSide,
      depthWrite: false,  // don't block inner objects
    })
    const cube = new THREE.Mesh(cubeGeometry, cubeMaterial)
    cube.renderOrder = 0
    scene.add(cube)
    disposables.push(cubeGeometry, cubeMaterial)

    // --- Edge wireframe ---
    const edgesGeometry = new THREE.EdgesGeometry(cubeGeometry)
    const edgesMaterial = new THREE.LineBasicMaterial({
      color: threeColor,
      transparent: true,
      opacity: 0.7,
      linewidth: 1,
    })
    const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial)
    cube.add(edges)
    disposables.push(edgesGeometry, edgesMaterial)

    // --- Single logo plane floating at cube center (rotates with cube) ---
    if (logo) {
      createLogoTexture(logo, threeColor).then((tex) => {
        disposables.push(tex)

        const planeMat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: 0.95,
          side: THREE.DoubleSide,
          depthWrite: false,
          depthTest: false,  // always visible through the transparent cube
        })
        disposables.push(planeMat)

        const planeGeo = new THREE.PlaneGeometry(1.2 * logoScale, 1.2 * logoScale)
        disposables.push(planeGeo)

        const plane = new THREE.Mesh(planeGeo, planeMat)
        plane.renderOrder = 1  // render after cube faces
        plane.position.set(0, 0, 0)
        cube.add(plane)
      })
    }

    // --- Vertex dots ---
    const dotGeometry = new THREE.SphereGeometry(0.04, 8, 8)
    const dotMaterial = new THREE.MeshBasicMaterial({
      color: threeColor,
      transparent: true,
      opacity: 0.9,
    })
    disposables.push(dotGeometry, dotMaterial)
    const vertices = [
      [-0.8, -0.8, -0.8], [-0.8, -0.8, 0.8], [-0.8, 0.8, -0.8], [-0.8, 0.8, 0.8],
      [0.8, -0.8, -0.8], [0.8, -0.8, 0.8], [0.8, 0.8, -0.8], [0.8, 0.8, 0.8],
    ]
    vertices.forEach(([x, y, z]) => {
      const dot = new THREE.Mesh(dotGeometry, dotMaterial)
      dot.position.set(x, y, z)
      cube.add(dot)
    })

    // --- Floating orbit particles ---
    const particleCount = 16
    const particlePositions = new Float32Array(particleCount * 3)
    const particleColors = new Float32Array(particleCount * 3)
    const particleGeom = new THREE.BufferGeometry()
    const particleAngles: number[] = []
    const particleRadii: number[] = []
    const particleYOffsets: number[] = []
    const particleSpeeds: number[] = []

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = 1.2 + Math.random() * 0.6
      const yOffset = (Math.random() - 0.5) * 2
      particleAngles.push(angle)
      particleRadii.push(radius)
      particleYOffsets.push(yOffset)
      particleSpeeds.push(0.3 + Math.random() * 0.5)

      particlePositions[i * 3] = Math.cos(angle) * radius
      particlePositions[i * 3 + 1] = yOffset
      particlePositions[i * 3 + 2] = Math.sin(angle) * radius

      particleColors[i * 3] = threeColor.r
      particleColors[i * 3 + 1] = threeColor.g
      particleColors[i * 3 + 2] = threeColor.b
    }

    particleGeom.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
    particleGeom.setAttribute('color', new THREE.BufferAttribute(particleColors, 3))
    const particleMat = new THREE.PointsMaterial({
      size: 3,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: false,
    })
    const particles = new THREE.Points(particleGeom, particleMat)
    scene.add(particles)
    disposables.push(particleGeom, particleMat)

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0x404050, 0.8)
    scene.add(ambientLight)

    const directional = new THREE.DirectionalLight(0xffffff, 0.6)
    directional.position.set(3, 4, 5)
    scene.add(directional)

    const pointLight = new THREE.PointLight(threeColor, 1.2, 10)
    pointLight.position.set(0, 0, 0)
    scene.add(pointLight)

    // --- Animation ---
    let time = 0
    const animate = () => {
      time += 0.008

      // Rotate outer cube
      cube.rotation.x = time * 0.6
      cube.rotation.y = time * 0.8

      // Pulse emissive intensity
      const pulse = 0.1 + Math.sin(time * 2) * 0.08
      cubeMaterial.emissiveIntensity = pulse
      cubeMaterial.opacity = 0.08 + Math.sin(time * 1.5) * 0.04

      // Animate orbit particles
      for (let i = 0; i < particleCount; i++) {
        particleAngles[i] += particleSpeeds[i] * 0.01
        particlePositions[i * 3] = Math.cos(particleAngles[i]) * particleRadii[i]
        particlePositions[i * 3 + 1] = particleYOffsets[i] + Math.sin(time * particleSpeeds[i]) * 0.3
        particlePositions[i * 3 + 2] = Math.sin(particleAngles[i]) * particleRadii[i]
      }
      particleGeom.attributes.position.needsUpdate = true

      renderer.render(scene, camera)
      animationIdRef.current = requestAnimationFrame(animate)
    }

    animationIdRef.current = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animationIdRef.current)
      disposables.forEach((d) => d.dispose())
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [color, logo ?? '', size, logoScale])

  return (
    <div
      ref={containerRef}
      style={{ width: size, height: size }}
      className="flex-shrink-0"
    />
  )
}
