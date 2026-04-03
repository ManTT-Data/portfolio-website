'use client'

import { useEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'
import { ParticleEngine } from '@/lib/three/particle-engine'
import {
  detectDevice,
  getParticleMultiplier,
  getConnectionMultiplier,
} from '@/lib/three/device-detection'

interface UseThreeNetworkOptions {
  particleCount: number
  connectionDistance: number
  mouseInfluence?: number
  colors?: string[]
  driftSpeed?: number
  enabled?: boolean
}

interface UseThreeNetworkReturn {
  init: (context: {
    renderer: THREE.WebGLRenderer
    scene: THREE.Scene
    camera: THREE.Camera
    width: number
    height: number
  }) => void
  resize: (width: number, height: number) => void
  setMouse: (x: number, y: number) => void
  dispose: () => void
}

export function useThreeNetwork(
  options: UseThreeNetworkOptions
): UseThreeNetworkReturn {
  const {
    particleCount,
    connectionDistance,
    mouseInfluence = 200,
    colors = ['#00D4FF', '#8B5CF6'],
    driftSpeed = 0.3,
    enabled = true,
  } = options

  const engineRef = useRef<ParticleEngine | null>(null)
  const pointsRef = useRef<THREE.Points | null>(null)
  const linesRef = useRef<THREE.LineSegments | null>(null)
  const animationIdRef = useRef<number>(0)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.Camera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const lastTimeRef = useRef<number>(0)
  const frameCountRef = useRef<number>(0)
  const containerRef = useRef<{ width: number; height: number } | null>(null)

  const dispose = useCallback(() => {
    cancelAnimationFrame(animationIdRef.current)
    animationIdRef.current = 0

    if (pointsRef.current) {
      pointsRef.current.geometry.dispose()
      ;(pointsRef.current.material as THREE.Material).dispose()
      sceneRef.current?.remove(pointsRef.current)
      pointsRef.current = null
    }

    if (linesRef.current) {
      linesRef.current.geometry.dispose()
      ;(linesRef.current.material as THREE.Material).dispose()
      sceneRef.current?.remove(linesRef.current)
      linesRef.current = null
    }

    if (engineRef.current) {
      engineRef.current.dispose()
      engineRef.current = null
    }
  }, [])

  const init = useCallback(
    (context: {
      renderer: THREE.WebGLRenderer
      scene: THREE.Scene
      camera: THREE.Camera
      width: number
      height: number
    }) => {
      dispose()
      containerRef.current = { width: context.width, height: context.height }

      const device = detectDevice()
      const particleMult = getParticleMultiplier(device.qualityLevel)
      const connMult = getConnectionMultiplier(device.qualityLevel)

      const actualCount = Math.max(
        Math.floor(particleCount * particleMult),
        device.qualityLevel === 'minimal' ? 10 : 50
      )
      const actualDist = connectionDistance * connMult

      const engine = new ParticleEngine({
        particleCount: actualCount,
        width: context.width,
        height: context.height,
        depth: 200,
        connectionDistance: actualDist,
        mouseInfluence,
        colors,
        driftSpeed,
      })

      engineRef.current = engine
      sceneRef.current = context.scene
      cameraRef.current = context.camera
      rendererRef.current = context.renderer

      // Points material
      const pointsMaterial = new THREE.PointsMaterial({
        size: 3,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        sizeAttenuation: false,
      })

      // Lines material
      const linesMaterial = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.4,
      })

      const points = new THREE.Points(engine.getPointsGeometry(), pointsMaterial)
      const lines = new THREE.LineSegments(
        engine.getLinesGeometry(),
        linesMaterial
      )

      pointsRef.current = points
      linesRef.current = lines

      context.scene.add(points)
      context.scene.add(lines)

      // Animation loop
      const animate = (time: number) => {
        if (!engineRef.current || !sceneRef.current || !cameraRef.current || !rendererRef.current) {
          return
        }

        const deltaTime = (time - lastTimeRef.current) / 1000
        lastTimeRef.current = time

        // Only animate if enabled
        if (enabled && device.qualityLevel !== 'minimal') {
          engineRef.current.update(deltaTime)
        }

        // Rebuild geometry periodically for lines
        frameCountRef.current++
        if (frameCountRef.current >= 10) {
          frameCountRef.current = 0
          if (linesRef.current && engineRef.current) {
            linesRef.current.geometry = engineRef.current.getLinesGeometry()
          }
        }

        rendererRef.current.render(sceneRef.current, cameraRef.current)
        animationIdRef.current = requestAnimationFrame(animate)
      }

      animationIdRef.current = requestAnimationFrame(animate)
    },
    [particleCount, connectionDistance, mouseInfluence, colors, driftSpeed, enabled, dispose]
  )

  const resize = useCallback((width: number, height: number) => {
    containerRef.current = { width, height }
    if (engineRef.current) {
      engineRef.current.setSize(width, height)
    }
  }, [])

  const setMouse = useCallback((x: number, y: number) => {
    if (engineRef.current) {
      engineRef.current.setMousePosition(x, y)
    }
  }, [])

  useEffect(() => {
    return () => {
      dispose()
    }
  }, [dispose])

  return { init, resize, setMouse, dispose }
}
