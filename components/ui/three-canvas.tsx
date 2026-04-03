'use client'

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import * as THREE from 'three'

export interface ThreeCanvasRef {
  getRenderer: () => THREE.WebGLRenderer | null
  getScene: () => THREE.Scene | null
  getCamera: () => THREE.Camera | null
}

export interface ThreeCanvasProps {
  className?: string
  style?: React.CSSProperties
  zIndex?: number
  children?: React.ReactNode
  onReady?: (context: {
    renderer: THREE.WebGLRenderer
    scene: THREE.Scene
    camera: THREE.Camera
  }) => void
}

export const ThreeCanvas = forwardRef<ThreeCanvasRef, ThreeCanvasProps>(
  ({ className = '', style, zIndex = 0, children, onReady }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const contextRef = useRef<{
      renderer: THREE.WebGLRenderer
      scene: THREE.Scene
      camera: THREE.OrthographicCamera
      animationId: number
    } | null>(null)
    const containerRef = useRef<HTMLDivElement>(null)

    useImperativeHandle(ref, () => ({
      getRenderer: () => contextRef.current?.renderer ?? null,
      getScene: () => contextRef.current?.scene ?? null,
      getCamera: () => contextRef.current?.camera ?? null,
    }))

    useEffect(() => {
      const canvas = canvasRef.current
      const container = containerRef.current
      if (!canvas || !container) return

      // Setup renderer
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
      })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setClearColor(0x000000, 0)
      renderer.setSize(container.clientWidth, container.clientHeight)

      // Setup scene
      const scene = new THREE.Scene()

      // Setup orthographic camera
      const aspect = container.clientWidth / container.clientHeight
      const frustumSize = container.clientHeight
      const camera = new THREE.OrthographicCamera(
        (frustumSize * aspect) / -2,
        (frustumSize * aspect) / 2,
        frustumSize / 2,
        frustumSize / -2,
        0.1,
        2000
      )
      camera.position.z = 1000

      contextRef.current = { renderer, scene, camera, animationId: 0 }

      // Resize observer
      const resizeObserver = new ResizeObserver(() => {
        if (!container || !contextRef.current) return
        const width = container.clientWidth
        const height = container.clientHeight
        const aspectRatio = width / height

        contextRef.current.renderer.setSize(width, height)

        camera.left = (frustumSize * aspectRatio) / -2
        camera.right = (frustumSize * aspectRatio) / 2
        camera.top = frustumSize / 2
        camera.bottom = frustumSize / -2
        camera.updateProjectionMatrix()
      })

      resizeObserver.observe(container)

      // Notify ready
      onReady?.({ renderer, scene, camera })

      return () => {
        resizeObserver.disconnect()
        if (contextRef.current) {
          cancelAnimationFrame(contextRef.current.animationId)
        }
        renderer.dispose()
        contextRef.current = null
      }
    }, [onReady])

    return (
      <div
        ref={containerRef}
        className={`absolute inset-0 ${className}`}
        style={{ zIndex, ...style }}
      >
        <canvas ref={canvasRef} className="w-full h-full" />
        {children}
      </div>
    )
  }
)

ThreeCanvas.displayName = 'ThreeCanvas'
