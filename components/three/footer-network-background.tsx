'use client'

import { useEffect, useRef, useCallback } from 'react'
import dynamic from 'next/dynamic'
import * as THREE from 'three'

const ThreeCanvas = dynamic(
  () => import('@/components/ui/three-canvas').then((m) => m.ThreeCanvas),
  { ssr: false }
)

interface FooterNetworkBackgroundProps {
  particleCount?: number
}

export function FooterNetworkBackground({
  particleCount = 50,
}: FooterNetworkBackgroundProps) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.Camera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const pointsRef = useRef<THREE.Points | null>(null)
  const linesRef = useRef<THREE.LineSegments | null>(null)
  const animationIdRef = useRef(0)
  const lastTimeRef = useRef(0)

  const nodesRef = useRef<Float32Array | null>(null)
  const velocitiesRef = useRef<Float32Array | null>(null)

  const handleReady = useCallback(
    (context: { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera }) => {
      sceneRef.current = context.scene
      cameraRef.current = context.camera
      rendererRef.current = context.renderer

      const width = 1400
      const height = 200

      const { detectDevice, getParticleMultiplier } = require('@/lib/three/device-detection')
      const device = detectDevice()
      const actualCount = Math.max(
        Math.floor(particleCount * getParticleMultiplier(device.qualityLevel)),
        15
      )

      const nodes = new Float32Array(actualCount * 3)
      const velocities = new Float32Array(actualCount * 3)
      const colors = new Float32Array(actualCount * 3)

      for (let i = 0; i < actualCount; i++) {
        nodes[i * 3] = (Math.random() - 0.5) * width
        nodes[i * 3 + 1] = (Math.random() - 0.5) * height
        nodes[i * 3 + 2] = 0

        velocities[i * 3] = (Math.random() - 0.5) * 0.15
        velocities[i * 3 + 1] = 0.15 + Math.random() * 0.1
        velocities[i * 3 + 2] = 0

        // Muted white
        colors[i * 3] = 0.6
        colors[i * 3 + 1] = 0.65
        colors[i * 3 + 2] = 0.7
      }

      nodesRef.current = nodes
      velocitiesRef.current = velocities

      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.BufferAttribute(nodes, 3))
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

      const pointsMaterial = new THREE.PointsMaterial({
        size: 2,
        vertexColors: true,
        transparent: true,
        opacity: 0.25,
        sizeAttenuation: false,
      })

      const linesMaterial = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.08,
      })

      const points = new THREE.Points(geometry, pointsMaterial)
      const lines = new THREE.LineSegments(geometry, linesMaterial)

      pointsRef.current = points
      linesRef.current = lines

      context.scene.add(points)
      context.scene.add(lines)

      const buildConnections = () => {
        const edgeData: number[] = []
        for (let i = 0; i < actualCount; i++) {
          for (let j = i + 1; j < actualCount; j++) {
            const dx = nodes[i * 3] - nodes[j * 3]
            const dy = nodes[i * 3 + 1] - nodes[j * 3 + 1]
            const dist = Math.sqrt(dx * dx + dy * dy)
            if (dist < 200) {
              edgeData.push(
                nodes[i * 3], nodes[i * 3 + 1], 0,
                nodes[j * 3], nodes[j * 3 + 1], 0
              )
            }
          }
        }
        return edgeData
      }

      let edgeGeometry = new THREE.BufferGeometry()
      const initEdges = buildConnections()
      edgeGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(initEdges), 3))
      edgeGeometry.setDrawRange(0, initEdges.length / 3)
      linesRef.current.geometry = edgeGeometry

      let frameCount = 0

      const animate = (time: number) => {
        if (!sceneRef.current || !cameraRef.current || !rendererRef.current) return

        const deltaTime = Math.min((time - lastTimeRef.current) / 1000, 0.05)
        lastTimeRef.current = time

        if (device.qualityLevel !== 'minimal') {
          const halfH = height / 2
          for (let i = 0; i < actualCount; i++) {
            nodes[i * 3] += velocities[i * 3] * deltaTime * 60
            nodes[i * 3 + 1] += velocities[i * 3 + 1] * deltaTime * 60

            if (nodes[i * 3 + 1] > halfH) {
              nodes[i * 3 + 1] = -halfH
              nodes[i * 3] = (Math.random() - 0.5) * width
            }
          }

          if (pointsRef.current) {
            (pointsRef.current.geometry.attributes.position.array as Float32Array).set(nodes)
            pointsRef.current.geometry.attributes.position.needsUpdate = true
          }

          frameCount++
          if (frameCount >= 30) {
            frameCount = 0
            const edges = buildConnections()
            edgeGeometry.dispose()
            edgeGeometry = new THREE.BufferGeometry()
            edgeGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(edges), 3))
            edgeGeometry.setDrawRange(0, edges.length / 3)
            if (linesRef.current) linesRef.current.geometry = edgeGeometry
          }
        }

        rendererRef.current.render(sceneRef.current, cameraRef.current)
        animationIdRef.current = requestAnimationFrame(animate)
      }

      animationIdRef.current = requestAnimationFrame(animate)
    },
    [particleCount]
  )

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animationIdRef.current)
      pointsRef.current?.geometry.dispose()
      ;(pointsRef.current?.material as THREE.Material)?.dispose()
      linesRef.current?.geometry.dispose()
      ;(linesRef.current?.material as THREE.Material)?.dispose()
      sceneRef.current?.remove(pointsRef.current!)
      sceneRef.current?.remove(linesRef.current!)
      rendererRef.current?.dispose()
    }
  }, [])

  return (
    <div
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 0, height: '200px', top: '-100px' }}
    >
      <ThreeCanvas zIndex={0} onReady={handleReady} />
    </div>
  )
}
