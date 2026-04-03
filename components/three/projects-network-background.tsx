'use client'

import { useEffect, useRef, useCallback } from 'react'
import dynamic from 'next/dynamic'
import * as THREE from 'three'

const ThreeCanvas = dynamic(
  () => import('@/components/ui/three-canvas').then((m) => m.ThreeCanvas),
  { ssr: false }
)

interface ProjectsNetworkBackgroundProps {
  activeProjectIndex?: number
}

// Color palettes per project – neon electric tones
const projectPalettes = [
  { primary: '#FF6B35', secondary: '#FF9A5C', accent: '#FFD166' },   // Warm orange
  { primary: '#00E5FF', secondary: '#18FFFF', accent: '#84FFFF' },   // Cyan electric
  { primary: '#E040FB', secondary: '#EA80FC', accent: '#FF80AB' },   // Magenta
  { primary: '#76FF03', secondary: '#B2FF59', accent: '#CCFF90' },   // Neon green
  { primary: '#7C4DFF', secondary: '#B388FF', accent: '#D1C4E9' },   // Deep purple
]

interface Neuron {
  x: number
  y: number
  vx: number
  vy: number
  baseSpeed: number
  phase: number
  amplitude: number
  pulsePhase: number
}

export function ProjectsNetworkBackground({
  activeProjectIndex = 0,
}: ProjectsNetworkBackgroundProps) {
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.Camera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const pointsRef = useRef<THREE.Points | null>(null)
  const linesRef = useRef<THREE.LineSegments | null>(null)
  const animationIdRef = useRef(0)
  const neuronsRef = useRef<Neuron[]>([])
  const colorTargetRef = useRef(projectPalettes[0])
  const colorCurrentRef = useRef({ ...projectPalettes[0] })
  const timeRef = useRef(0)
  const pulseWavesRef = useRef<{ x: number; y: number; time: number; speed: number }[]>([])

  // Update target colors when project changes
  useEffect(() => {
    const palette = projectPalettes[activeProjectIndex % projectPalettes.length]
    colorTargetRef.current = palette

    // Create a pulse wave from center on project change
    pulseWavesRef.current.push({
      x: 0,
      y: 0,
      time: 0,
      speed: 300,
    })
  }, [activeProjectIndex])

  const handleReady = useCallback(
    (context: { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera }) => {
      sceneRef.current = context.scene
      cameraRef.current = context.camera
      rendererRef.current = context.renderer

      const { detectDevice } = require('@/lib/three/device-detection')
      const device = detectDevice()

      const neuronCount = device.qualityLevel === 'high' ? 120 : device.qualityLevel === 'medium' ? 70 : 40
      const connectionDistance = 140

      // Initialize neurons with chaotic parameters
      const neurons: Neuron[] = []
      const width = context.renderer.domElement.width || 1200
      const height = context.renderer.domElement.height || 800

      for (let i = 0; i < neuronCount; i++) {
        const speedBase = 0.3 + Math.random() * 1.2
        const angle = Math.random() * Math.PI * 2
        neurons.push({
          x: (Math.random() - 0.5) * width * 1.2,
          y: (Math.random() - 0.5) * height * 1.2,
          vx: Math.cos(angle) * speedBase,
          vy: Math.sin(angle) * speedBase,
          baseSpeed: speedBase,
          phase: Math.random() * Math.PI * 2,
          amplitude: 20 + Math.random() * 60,
          pulsePhase: Math.random() * Math.PI * 2,
        })
      }
      neuronsRef.current = neurons

      // Points geometry
      const positions = new Float32Array(neuronCount * 3)
      const colors = new Float32Array(neuronCount * 3)
      const sizes = new Float32Array(neuronCount)

      const pointsGeometry = new THREE.BufferGeometry()
      pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      pointsGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
      pointsGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))

      const pointsMaterial = new THREE.PointsMaterial({
        size: 5,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        sizeAttenuation: false,
        blending: THREE.AdditiveBlending,
      })

      const points = new THREE.Points(pointsGeometry, pointsMaterial)
      pointsRef.current = points
      context.scene.add(points)

      // Lines geometry (pre-allocated)
      const maxLines = neuronCount * 6
      const linePositions = new Float32Array(maxLines * 6)
      const lineColors = new Float32Array(maxLines * 6)
      const lineGeometry = new THREE.BufferGeometry()
      lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3))
      lineGeometry.setAttribute('color', new THREE.BufferAttribute(lineColors, 3))

      const linesMaterial = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
      })

      const lines = new THREE.LineSegments(lineGeometry, linesMaterial)
      linesRef.current = lines
      context.scene.add(lines)

      // Lerp color helper
      const lerpColor = (current: string, target: string, t: number): THREE.Color => {
        const c = new THREE.Color(current)
        const tgt = new THREE.Color(target)
        c.lerp(tgt, t)
        return c
      }

      const animate = () => {
        if (!sceneRef.current || !cameraRef.current || !rendererRef.current) return

        timeRef.current += 0.016

        // Smoothly lerp current colors toward target
        const lerpFactor = 0.02
        const curr = colorCurrentRef.current
        const tgt = colorTargetRef.current
        const primaryColor = lerpColor(curr.primary, tgt.primary, lerpFactor)
        const secondaryColor = lerpColor(curr.secondary, tgt.secondary, lerpFactor)
        const accentColor = lerpColor(curr.accent, tgt.accent, lerpFactor)
        curr.primary = '#' + primaryColor.getHexString()
        curr.secondary = '#' + secondaryColor.getHexString()
        curr.accent = '#' + accentColor.getHexString()

        // Update pulse waves
        const waves = pulseWavesRef.current
        waves.forEach((w) => { w.time += 0.016 })
        // Remove old waves
        pulseWavesRef.current = waves.filter((w) => w.time < 3)

        const halfW = width * 0.6
        const halfH = height * 0.6

        // Update neurons with chaotic motion
        for (let i = 0; i < neuronCount; i++) {
          const n = neurons[i]
          const t = timeRef.current

          // Chaotic Lorenz-inspired perturbation
          const sigma = 0.5
          const rho = 0.3
          const pertX = sigma * (n.vy - n.vx) * 0.01
          const pertY = (n.vx * rho - n.vy) * 0.01
          n.vx += pertX + Math.sin(t * 0.7 + n.phase) * 0.05
          n.vy += pertY + Math.cos(t * 0.5 + n.phase * 1.3) * 0.05

          // Speed clamping
          const speed = Math.sqrt(n.vx * n.vx + n.vy * n.vy)
          const maxSpeed = n.baseSpeed * 2
          if (speed > maxSpeed) {
            n.vx = (n.vx / speed) * maxSpeed
            n.vy = (n.vy / speed) * maxSpeed
          }

          // Apply pulse wave forces
          for (const wave of pulseWavesRef.current) {
            const waveRadius = wave.time * wave.speed
            const dx = n.x - wave.x
            const dy = n.y - wave.y
            const dist = Math.sqrt(dx * dx + dy * dy)
            if (Math.abs(dist - waveRadius) < 50) {
              const force = (1 - wave.time / 3) * 2
              n.vx += (dx / (dist + 1)) * force
              n.vy += (dy / (dist + 1)) * force
            }
          }

          // Sinusoidal wobble
          n.x += n.vx + Math.sin(t * 1.3 + n.phase) * n.amplitude * 0.002
          n.y += n.vy + Math.cos(t * 0.9 + n.phase * 0.7) * n.amplitude * 0.002

          // Wrap around boundaries
          if (n.x > halfW) n.x = -halfW
          if (n.x < -halfW) n.x = halfW
          if (n.y > halfH) n.y = -halfH
          if (n.y < -halfH) n.y = halfH

          positions[i * 3] = n.x
          positions[i * 3 + 1] = n.y
          positions[i * 3 + 2] = 0

          // Pulsing size
          const sizePulse = 3 + Math.sin(t * 2 + n.pulsePhase) * 2
          sizes[i] = sizePulse

          // Color mix based on position
          const colorMix = (Math.sin(t * 0.5 + n.phase) + 1) * 0.5
          const c = colorMix < 0.33
            ? primaryColor.clone().lerp(secondaryColor, colorMix * 3)
            : colorMix < 0.66
              ? secondaryColor.clone().lerp(accentColor, (colorMix - 0.33) * 3)
              : accentColor.clone().lerp(primaryColor, (colorMix - 0.66) * 3)

          colors[i * 3] = c.r
          colors[i * 3 + 1] = c.g
          colors[i * 3 + 2] = c.b
        }

        pointsGeometry.attributes.position.needsUpdate = true
        pointsGeometry.attributes.color.needsUpdate = true

        // Build connections - neural synapses
        let lineIndex = 0
        for (let i = 0; i < neuronCount && lineIndex < maxLines; i++) {
          for (let j = i + 1; j < neuronCount && lineIndex < maxLines; j++) {
            const dx = neurons[i].x - neurons[j].x
            const dy = neurons[i].y - neurons[j].y
            const dist = Math.sqrt(dx * dx + dy * dy)

            if (dist < connectionDistance) {
              const fade = 1 - dist / connectionDistance
              const pulse = 0.3 + Math.sin(timeRef.current * 3 + i * 0.1 + j * 0.07) * 0.2

              const idx = lineIndex * 6
              linePositions[idx] = neurons[i].x
              linePositions[idx + 1] = neurons[i].y
              linePositions[idx + 2] = 0
              linePositions[idx + 3] = neurons[j].x
              linePositions[idx + 4] = neurons[j].y
              linePositions[idx + 5] = 0

              const intensity = fade * pulse
              const lc = primaryColor.clone().lerp(accentColor, fade)
              lineColors[idx] = lc.r * intensity
              lineColors[idx + 1] = lc.g * intensity
              lineColors[idx + 2] = lc.b * intensity
              lineColors[idx + 3] = lc.r * intensity * 0.5
              lineColors[idx + 4] = lc.g * intensity * 0.5
              lineColors[idx + 5] = lc.b * intensity * 0.5

              lineIndex++
            }
          }
        }

        lineGeometry.setDrawRange(0, lineIndex * 2)
        lineGeometry.attributes.position.needsUpdate = true
        lineGeometry.attributes.color.needsUpdate = true

        rendererRef.current.render(sceneRef.current, cameraRef.current)
        animationIdRef.current = requestAnimationFrame(animate)
      }

      animationIdRef.current = requestAnimationFrame(animate)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animationIdRef.current)
      pointsRef.current?.geometry.dispose()
      ;(pointsRef.current?.material as THREE.Material)?.dispose()
      linesRef.current?.geometry.dispose()
      ;(linesRef.current?.material as THREE.Material)?.dispose()
      rendererRef.current?.dispose()
    }
  }, [])

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
      <ThreeCanvas zIndex={0} onReady={handleReady} />
    </div>
  )
}
