'use client'

import { useEffect, useRef, useCallback } from 'react'
import dynamic from 'next/dynamic'
import * as THREE from 'three'

const ThreeCanvas = dynamic(
  () => import('@/components/ui/three-canvas').then((m) => m.ThreeCanvas),
  { ssr: false }
)

interface WorkExperienceNetworkBackgroundProps {
  particleCount?: number
  connectionDistance?: number
}

export function WorkExperienceNetworkBackground({
  particleCount = 120,
  connectionDistance = 120,
}: WorkExperienceNetworkBackgroundProps) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.Camera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const pointsRef = useRef<THREE.Points | null>(null)
  const linesRef = useRef<THREE.LineSegments | null>(null)
  const animationIdRef = useRef(0)
  const lastTimeRef = useRef(0)
  const frameCountRef = useRef(0)

  const nodesRef = useRef<Float32Array | null>(null)
  const velocitiesRef = useRef<Float32Array | null>(null)
  const colorsRef = useRef<Float32Array | null>(null)
  const nodeColorMapRef = useRef<{ r: number; g: number; b: number }[]>([])

  const colors = ['#00D4FF', '#8B5CF6', '#06B6D4', '#7C3AED']

  const handleReady = useCallback(
    (context: { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera }) => {
      sceneRef.current = context.scene
      cameraRef.current = context.camera
      rendererRef.current = context.renderer

      const width = 1400
      const height = 1200
      const depth = 100

      const { detectDevice, getParticleMultiplier, getConnectionMultiplier } = require('@/lib/three/device-detection')
      const device = detectDevice()
      const actualCount = Math.max(Math.floor(particleCount * getParticleMultiplier(device.qualityLevel)), 30)
      const actualDist = connectionDistance * getConnectionMultiplier(device.qualityLevel)

      // Init nodes with vertical flow
      const nodes = new Float32Array(actualCount * 3)
      const velocities = new Float32Array(actualCount * 3)
      const nodeColors = new Float32Array(actualCount * 3)

      for (let i = 0; i < actualCount; i++) {
        nodes[i * 3] = (Math.random() - 0.5) * width
        nodes[i * 3 + 1] = (Math.random() - 0.5) * height
        nodes[i * 3 + 2] = (Math.random() - 0.5) * depth

        // Upward drift + slight horizontal sway
        velocities[i * 3] = (Math.random() - 0.5) * 0.3
        velocities[i * 3 + 1] = 0.3 + Math.random() * 0.4
        velocities[i * 3 + 2] = 0

        const c = new THREE.Color(colors[i % colors.length])
        nodeColors[i * 3] = c.r
        nodeColors[i * 3 + 1] = c.g
        nodeColors[i * 3 + 2] = c.b

        // Cache per-index color tuple for buildConnections
        nodeColorMapRef.current[i] = { r: c.r, g: c.g, b: c.b }
      }

      nodesRef.current = nodes
      velocitiesRef.current = velocities
      colorsRef.current = nodeColors

      // Points geometry
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.BufferAttribute(nodes, 3))
      geometry.setAttribute('color', new THREE.BufferAttribute(nodeColors, 3))

      const pointsMaterial = new THREE.PointsMaterial({
        size: 3,
        vertexColors: true,
        transparent: true,
        opacity: 0.7,
        sizeAttenuation: false,
      })

      const linesMaterial = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.2,
      })

      const points = new THREE.Points(geometry, pointsMaterial)
      const lines = new THREE.LineSegments(geometry, linesMaterial)

      pointsRef.current = points
      linesRef.current = lines

      context.scene.add(points)
      context.scene.add(lines)

      // Build connections helper
      const buildConnections = () => {
        const nodeColorMap = nodeColorMapRef.current
        const edgePositions: number[] = []
        for (let i = 0; i < actualCount; i++) {
          for (let j = i + 1; j < actualCount; j++) {
            const dx = nodes[i * 3] - nodes[j * 3]
            const dy = nodes[i * 3 + 1] - nodes[j * 3 + 1]
            const dz = nodes[i * 3 + 2] - nodes[j * 3 + 2]
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)

            if (dist < actualDist) {
              const alpha = 1 - dist / actualDist
              const ci = nodeColorMap[i]
              const cj = nodeColorMap[j]
              edgePositions.push(
                nodes[i * 3], nodes[i * 3 + 1], nodes[i * 3 + 2],
                nodes[j * 3], nodes[j * 3 + 1], nodes[j * 3 + 2],
                ci.r * alpha * 0.3, ci.g * alpha * 0.3, ci.b * alpha * 0.3,
                cj.r * alpha * 0.3, cj.g * alpha * 0.3, cj.b * alpha * 0.3
              )
            }
          }
        }
        return new Float32Array(edgePositions)
      }

      let edgeGeometry = new THREE.BufferGeometry()
      edgeGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3))
      edgeGeometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(0), 3))

      // Animation
      const animate = (time: number) => {
        if (!sceneRef.current || !cameraRef.current || !rendererRef.current) return

        const deltaTime = Math.min((time - lastTimeRef.current) / 1000, 0.05)
        lastTimeRef.current = time

        if (device.qualityLevel !== 'minimal') {
          // Update positions — vertical flow
          const halfH = height / 2
          for (let i = 0; i < actualCount; i++) {
            nodes[i * 3] += velocities[i * 3] * deltaTime * 60
            nodes[i * 3 + 1] += velocities[i * 3 + 1] * deltaTime * 60
            nodes[i * 3 + 2] += velocities[i * 3 + 2] * deltaTime * 60

            // Wrap
            if (nodes[i * 3 + 1] > halfH) {
              nodes[i * 3 + 1] = -halfH
              nodes[i * 3] = (Math.random() - 0.5) * width
            }
          }

          if (pointsRef.current) {
            (pointsRef.current.geometry.attributes.position.array as Float32Array).set(nodes)
            pointsRef.current.geometry.attributes.position.needsUpdate = true
          }

          // Rebuild connections periodically
          frameCountRef.current++
          if (frameCountRef.current >= 15) {
            frameCountRef.current = 0
            if (linesRef.current) {
              const edges = buildConnections()
              edgeGeometry.dispose()
              edgeGeometry = new THREE.BufferGeometry()
              edgeGeometry.setAttribute('position', new THREE.BufferAttribute(edges.slice(0, edges.length / 2 * 3), 3))
              edgeGeometry.setDrawRange(0, edges.length / 6)
              linesRef.current.geometry = edgeGeometry
            }
          }
        }

        rendererRef.current.render(sceneRef.current, cameraRef.current)
        animationIdRef.current = requestAnimationFrame(animate)
      }

      animationIdRef.current = requestAnimationFrame(animate)
    },
    [particleCount, connectionDistance, colors]
  )

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animationIdRef.current)
      if (pointsRef.current) {
        pointsRef.current.geometry.dispose()
        ;(pointsRef.current.material as THREE.Material).dispose()
        sceneRef.current?.remove(pointsRef.current)
      }
      if (linesRef.current) {
        linesRef.current.geometry.dispose()
        ;(linesRef.current.material as THREE.Material).dispose()
        sceneRef.current?.remove(linesRef.current)
      }
      if (rendererRef.current) rendererRef.current.dispose()
    }
  }, [])

  return (
    <div ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
      <ThreeCanvas zIndex={0} onReady={handleReady} />
    </div>
  )
}
