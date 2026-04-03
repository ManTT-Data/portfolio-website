'use client'

import { useEffect, useRef, useCallback } from 'react'
import dynamic from 'next/dynamic'
import * as THREE from 'three'

const ThreeCanvas = dynamic(
  () => import('@/components/ui/three-canvas').then((m) => m.ThreeCanvas),
  { ssr: false }
)

interface HeroNetworkBackgroundProps {
  particleCount?: number
  connectionDistance?: number
  mouseInfluence?: number
}

export function HeroNetworkBackground({
  particleCount = 300,
  connectionDistance = 150,
  mouseInfluence = 200,
}: HeroNetworkBackgroundProps) {
  const canvasRef = useRef<{ getRenderer: () => THREE.WebGLRenderer | null; getScene: () => THREE.Scene | null; getCamera: () => THREE.Camera | null } | null>(null)
  const mouseXRef = useRef(0)
  const mouseYRef = useRef(0)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.Camera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const engineRef = useRef<import('@/lib/three/particle-engine').ParticleEngine | null>(null)
  const pointsRef = useRef<THREE.Points | null>(null)
  const linesRef = useRef<THREE.LineSegments | null>(null)
  const animationIdRef = useRef(0)
  const lastTimeRef = useRef(0)
  const frameCountRef = useRef(0)

  const colors = ['#00D4FF', '#8B5CF6', '#06B6D4', '#7C3AED', '#22D3EE']

  const handleReady = useCallback(
    (context: { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera }) => {
      sceneRef.current = context.scene
      cameraRef.current = context.camera
      rendererRef.current = context.renderer

      const container = canvasRef.current as unknown as { clientWidth: number; clientHeight: number }
      const width = 1200
      const height = 800

      // Lazy import to avoid SSR issues
      import('@/lib/three/particle-engine').then(({ ParticleEngine }) => {
        const { detectDevice, getParticleMultiplier, getConnectionMultiplier } = require('@/lib/three/device-detection')

        const device = detectDevice()
        const particleMult = getParticleMultiplier(device.qualityLevel)
        const connMult = getConnectionMultiplier(device.qualityLevel)

        const actualCount = Math.max(Math.floor(particleCount * particleMult), 50)
        const actualDist = connectionDistance * connMult

        const engine = new ParticleEngine({
          particleCount: actualCount,
          width,
          height,
          depth: 200,
          connectionDistance: actualDist,
          mouseInfluence,
          colors,
          driftSpeed: 0.4,
        })

        engineRef.current = engine

        const pointsMaterial = new THREE.PointsMaterial({
          size: 3,
          vertexColors: true,
          transparent: true,
          opacity: 0.85,
          sizeAttenuation: false,
        })

        const linesMaterial = new THREE.LineBasicMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.25,
        })

        const points = new THREE.Points(engine.getPointsGeometry(), pointsMaterial)
        const lines = new THREE.LineSegments(engine.getLinesGeometry(), linesMaterial)

        pointsRef.current = points
        linesRef.current = lines

        context.scene.add(points)
        context.scene.add(lines)

        // Animation loop
        const animate = (time: number) => {
          if (!engineRef.current || !sceneRef.current || !cameraRef.current || !rendererRef.current) return

          const deltaTime = Math.min((time - lastTimeRef.current) / 1000, 0.05)
          lastTimeRef.current = time

          if (device.qualityLevel !== 'minimal') {
            engineRef.current.update(deltaTime)
          }

          frameCountRef.current++
          if (frameCountRef.current >= 10) {
            frameCountRef.current = 0
            if (linesRef.current && engineRef.current) {
              linesRef.current.geometry = engineRef.current.getLinesGeometry()
            }
          }

          rendererRef.current!.render(sceneRef.current!, cameraRef.current!)
          animationIdRef.current = requestAnimationFrame(animate)
        }

        animationIdRef.current = requestAnimationFrame(animate)
      })
    },
    [particleCount, connectionDistance, mouseInfluence, colors]
  )

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!engineRef.current) return
    // clientX/Y are already viewport-relative — no getBoundingClientRect needed
    mouseXRef.current = e.clientX
    mouseYRef.current = e.clientY
    engineRef.current.setMousePosition(e.clientX, e.clientY)
  }, [])

  const handleResize = useCallback(() => {
    if (!engineRef.current) return
    const width = window.innerWidth
    const height = window.innerHeight
    engineRef.current.setSize(width, height)
    if (rendererRef.current && sceneRef.current && cameraRef.current) {
      rendererRef.current.setSize(width, height)
      const aspect = width / height
      const camera = cameraRef.current as THREE.OrthographicCamera
      if (aspect !== undefined) {
        const frustumSize = 800
        camera.left = (frustumSize * aspect) / -2
        camera.right = (frustumSize * aspect) / 2
        camera.top = frustumSize / 2
        camera.bottom = frustumSize / -2
        camera.updateProjectionMatrix()
      }
    }
  }, [])

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', handleResize)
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
      if (engineRef.current) {
        engineRef.current.dispose()
      }
      if (rendererRef.current) {
        rendererRef.current.dispose()
      }
    }
  }, [handleMouseMove, handleResize])

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
      onMouseMove={handleMouseMove as unknown as React.MouseEventHandler<HTMLDivElement>}
    >
      <ThreeCanvas
        ref={canvasRef as unknown as React.Ref<{ getRenderer: () => THREE.WebGLRenderer | null; getScene: () => THREE.Scene | null; getCamera: () => THREE.Camera | null }>}
        zIndex={0}
        onReady={handleReady}
      />
    </div>
  )
}
