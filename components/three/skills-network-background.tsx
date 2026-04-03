'use client'

import { useEffect, useRef, useCallback } from 'react'
import dynamic from 'next/dynamic'
import * as THREE from 'three'

const ThreeCanvas = dynamic(
  () => import('@/components/ui/three-canvas').then((m) => m.ThreeCanvas),
  { ssr: false }
)

interface SkillOrbitalNetworkProps {
  color: string
  particleCount?: number
}

function SkillOrbitalNetwork({ color, particleCount = 15 }: SkillOrbitalNetworkProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.Camera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const pointsRef = useRef<THREE.Points | null>(null)
  const linesRef = useRef<THREE.LineSegments | null>(null)
  const animationIdRef = useRef(0)
  const lastTimeRef = useRef(0)
  const frameCountRef = useRef(0)

  // Orbital state
  const orbitsRef = useRef<{ angle: number; radius: number; speed: number }[]>([])

  const handleReady = useCallback(
    (context: { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera }) => {
      sceneRef.current = context.scene
      cameraRef.current = context.camera
      rendererRef.current = context.renderer

      const centerX = 0
      const centerY = 0

      const { detectDevice } = require('@/lib/three/device-detection')
      const device = detectDevice()
      const actualCount = Math.max(
        Math.floor(particleCount * (device.qualityLevel === 'high' ? 1 : device.qualityLevel === 'medium' ? 0.6 : 0.3)),
        5
      )

      // Init orbital data
      const orbits: { angle: number; radius: number; speed: number }[] = []
      for (let i = 0; i < actualCount; i++) {
        orbits.push({
          angle: Math.random() * Math.PI * 2,
          radius: 25 + Math.random() * 35,
          speed: 0.005 + Math.random() * 0.015,
        })
      }
      orbitsRef.current = orbits

      // Precompute positions
      const positions = new Float32Array(actualCount * 3)
      for (let i = 0; i < actualCount; i++) {
        positions[i * 3] = centerX + Math.cos(orbits[i].angle) * orbits[i].radius
        positions[i * 3 + 1] = centerY + Math.sin(orbits[i].angle) * orbits[i].radius
        positions[i * 3 + 2] = 0
      }

      const colorObj = new THREE.Color(color)
      const colors = new Float32Array(actualCount * 3)
      for (let i = 0; i < actualCount; i++) {
        colors[i * 3] = colorObj.r
        colors[i * 3 + 1] = colorObj.g
        colors[i * 3 + 2] = colorObj.b
      }

      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

      const pointsMaterial = new THREE.PointsMaterial({
        size: 4,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        sizeAttenuation: false,
      })

      const linesMaterial = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.25,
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
            const dx = positions[i * 3] - positions[j * 3]
            const dy = positions[i * 3 + 1] - positions[j * 3 + 1]
            if (Math.sqrt(dx * dx + dy * dy) < 40) {
              edgeData.push(
                positions[i * 3], positions[i * 3 + 1], 0,
                positions[j * 3], positions[j * 3 + 1], 0
              )
            }
          }
        }
        return edgeData
      }

      const edgeGeometry = new THREE.BufferGeometry()
      edgeGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buildConnections()), 3))
      edgeGeometry.setDrawRange(0, buildConnections().length / 3)
      linesRef.current.geometry = edgeGeometry

      const animate = (time: number) => {
        if (!sceneRef.current || !cameraRef.current || !rendererRef.current) return

        const deltaTime = Math.min((time - lastTimeRef.current) / 1000, 0.05)
        lastTimeRef.current = time

        if (device.qualityLevel !== 'minimal') {
          for (let i = 0; i < actualCount; i++) {
            orbits[i].angle += orbits[i].speed * deltaTime * 60
            positions[i * 3] = centerX + Math.cos(orbits[i].angle) * orbits[i].radius
            positions[i * 3 + 1] = centerY + Math.sin(orbits[i].angle) * orbits[i].radius
          }

          if (pointsRef.current) {
            (pointsRef.current.geometry.attributes.position.array as Float32Array).set(positions)
            pointsRef.current.geometry.attributes.position.needsUpdate = true
          }

          frameCountRef.current++
          if (frameCountRef.current >= 20) {
            frameCountRef.current = 0
            const edges = buildConnections()
            edgeGeometry.dispose()
            const newGeom = new THREE.BufferGeometry()
            newGeom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(edges), 3))
            newGeom.setDrawRange(0, edges.length / 3)
            if (linesRef.current) linesRef.current.geometry = newGeom
          }
        }

        rendererRef.current.render(sceneRef.current, cameraRef.current)
        animationIdRef.current = requestAnimationFrame(animate)
      }

      animationIdRef.current = requestAnimationFrame(animate)
    },
    [color, particleCount]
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
    <div ref={containerRef} className="absolute inset-0 pointer-events-none">
      <ThreeCanvas zIndex={1} onReady={handleReady} />
    </div>
  )
}

interface SkillsNetworkBackgroundProps {
  skills: { color: string; position: DOMRect }[]
}

export function SkillsNetworkBackground(_props: SkillsNetworkBackgroundProps) {
  return null
}

export { SkillOrbitalNetwork }
