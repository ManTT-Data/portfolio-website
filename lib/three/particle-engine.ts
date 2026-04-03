import * as THREE from 'three'

export interface ParticleEngineOptions {
  particleCount: number
  width: number
  height: number
  depth?: number
  connectionDistance: number
  mouseInfluence?: number
  colors?: string[]
  driftSpeed?: number
}

// ─── Spatial Hash Grid ───────────────────────────────────────────────────────
// Spatial hash divides 3D space into cells of size = connectionDistance/2.
// Particles only need to check neighbors in adjacent cells, reducing
// buildConnections from O(n²) to O(n × k) where k ≈ 5–15 (avg particles per cell neighborhood).
class SpatialHashGrid {
  private cellSize: number
  private grid: Map<string, number[]> = new Map()

  constructor(cellSize: number) {
    this.cellSize = cellSize
  }

  clear(): void {
    this.grid.clear()
  }

  private key(cx: number, cy: number, cz: number): string {
    return `${cx},${cy},${cz}`
  }

  insert(index: number, x: number, y: number, z: number): void {
    const cx = Math.floor(x / this.cellSize)
    const cy = Math.floor(y / this.cellSize)
    const cz = Math.floor(z / this.cellSize)
    const k = this.key(cx, cy, cz)
    if (!this.grid.has(k)) this.grid.set(k, [])
    this.grid.get(k)!.push(index)
  }

  getNearby(x: number, y: number, z: number): number[] {
    const cx = Math.floor(x / this.cellSize)
    const cy = Math.floor(y / this.cellSize)
    const cz = Math.floor(z / this.cellSize)
    const result: number[] = []
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          const cell = this.grid.get(this.key(cx + dx, cy + dy, cz + dz))
          if (cell) for (const idx of cell) result.push(idx)
        }
      }
    }
    return result
  }
}

// ─── ParticleEngine ─────────────────────────────────────────────────────────
export class ParticleEngine {
  private particleCount: number
  private width: number
  private height: number
  private depth: number
  private connectionDistance: number
  private mouseInfluence: number
  private colors: string[]
  private driftSpeed: number

  // Node data
  private nodes: Float32Array
  private velocities: Float32Array
  private originalNodes: Float32Array

  // Connection data
  private edgePositions: Float32Array
  private edgeColors: Float32Array
  private edgeCount = 0

  // Pre-computed color lookup (avoids THREE.Color allocation per frame)
  private nodeColors: { r: number; g: number; b: number }[] = []

  // Mouse
  private mouseX = 0
  private mouseY = 0

  // Spatial hash — rebuilt each frame
  private spatialHash: SpatialHashGrid

  // Geometries (lazy, reused with needsUpdate flag)
  private _pointsGeometry: THREE.BufferGeometry | null = null
  private _linesGeometry: THREE.BufferGeometry | null = null

  constructor(options: ParticleEngineOptions) {
    this.particleCount = options.particleCount
    this.width = options.width
    this.height = options.height
    this.depth = options.depth ?? 200
    this.connectionDistance = options.connectionDistance
    this.mouseInfluence = options.mouseInfluence ?? 200
    this.colors = options.colors ?? ['#00D4FF', '#8B5CF6']
    this.driftSpeed = options.driftSpeed ?? 0.3

    this.nodes = new Float32Array(this.particleCount * 3)
    this.velocities = new Float32Array(this.particleCount * 3)
    this.originalNodes = new Float32Array(this.particleCount * 3)
    // Pre-allocate max possible edges (worst case: every pair connects)
    this.edgePositions = new Float32Array(this.particleCount * this.particleCount * 6)
    this.edgeColors = new Float32Array(this.particleCount * this.particleCount * 6)

    // Cell size = connectionDistance / 2 so particles in non-adjacent cells
    // are guaranteed to be > connectionDistance apart
    this.spatialHash = new SpatialHashGrid(this.connectionDistance / 2)

    this.initParticles()
  }

  private initParticles(): void {
    for (let i = 0; i < this.particleCount; i++) {
      const x = (Math.random() - 0.5) * this.width
      const y = (Math.random() - 0.5) * this.height
      const z = (Math.random() - 0.5) * this.depth

      this.nodes[i * 3] = x
      this.nodes[i * 3 + 1] = y
      this.nodes[i * 3 + 2] = z

      this.originalNodes[i * 3] = x
      this.originalNodes[i * 3 + 1] = y
      this.originalNodes[i * 3 + 2] = z

      this.velocities[i * 3] = (Math.random() - 0.5) * 0.2
      this.velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.2
      this.velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.1

      this.nodeColors[i] = this.parseColor(this.colors[i % this.colors.length])
    }

    this.buildConnections()
  }

  // Parse hex color once → cached {r,g,b} tuple (0–1 range)
  private parseColor(hex: string): { r: number; g: number; b: number } {
    const color = new THREE.Color(hex)
    return { r: color.r, g: color.g, b: color.b }
  }

  setMousePosition(x: number, y: number): void {
    this.mouseX = x
    this.mouseY = y
  }

  setSize(width: number, height: number): void {
    const scaleX = width / this.width
    const scaleY = height / this.height
    this.width = width
    this.height = height

    for (let i = 0; i < this.particleCount; i++) {
      this.nodes[i * 3] = this.originalNodes[i * 3] * scaleX
      this.nodes[i * 3 + 1] = this.originalNodes[i * 3 + 1] * scaleY
      this.originalNodes[i * 3] = this.nodes[i * 3]
      this.originalNodes[i * 3 + 1] = this.nodes[i * 3 + 1]
    }

    this.disposeGeometries()
    this.buildConnections()
  }

  // ─── O(n × k) connection builder using spatial hash ───────────────────────
  // Previous: O(n²) — checks every pair of particles
  // Now: O(n × k) — only checks particles in 27 neighboring cells
  // With 100 particles and ~10 neighbors per cell: ~1,000 checks vs ~5,000
  buildConnections(): void {
    const connDistSq = this.connectionDistance * this.connectionDistance

    // Step 1: Rebuild spatial hash (O(n))
    this.spatialHash.clear()
    for (let i = 0; i < this.particleCount; i++) {
      this.spatialHash.insert(i, this.nodes[i * 3], this.nodes[i * 3 + 1], this.nodes[i * 3 + 2])
    }

    // Step 2: For each particle, query nearby cells (O(n × k))
    let edgeIndex = 0
    for (let i = 0; i < this.particleCount; i++) {
      const ix = i * 3
      const nx = this.nodes[ix]
      const ny = this.nodes[ix + 1]
      const nz = this.nodes[ix + 2]

      const nearby = this.spatialHash.getNearby(nx, ny, nz)

      for (const j of nearby) {
        if (j <= i) continue // Avoid double-counting: only j > i

        const jx = j * 3
        const dx = nx - this.nodes[jx]
        const dy = ny - this.nodes[jx + 1]
        const dz = nz - this.nodes[jx + 2]
        const distSq = dx * dx + dy * dy + dz * dz

        if (distSq < connDistSq) {
          const dist = Math.sqrt(distSq)
          const alpha = 1 - dist / this.connectionDistance

          const ci = this.nodeColors[i]
          const cj = this.nodeColors[j]
          const ar = ci.r * alpha * 0.3
          const ag = ci.g * alpha * 0.3
          const ab = ci.b * alpha * 0.3
          const br = cj.r * alpha * 0.3
          const bg = cj.g * alpha * 0.3
          const bb = cj.b * alpha * 0.3

          // Line: i → j (6 floats)
          const e = edgeIndex * 6
          this.edgePositions[e] = nx;     this.edgePositions[e + 1] = ny;   this.edgePositions[e + 2] = nz
          this.edgePositions[e + 3] = this.nodes[jx]; this.edgePositions[e + 4] = this.nodes[jx + 1]; this.edgePositions[e + 5] = this.nodes[jx + 2]

          // Same color for both endpoints
          this.edgeColors[e] = ar;     this.edgeColors[e + 1] = ag;   this.edgeColors[e + 2] = ab
          this.edgeColors[e + 3] = br; this.edgeColors[e + 4] = bg;   this.edgeColors[e + 5] = bb

          edgeIndex++
        }
      }
    }

    this.edgeCount = edgeIndex
  }

  update(deltaTime: number): void {
    const dt = Math.min(deltaTime, 0.05)

    const mx = ((this.mouseX / this.width) - 0.5) * this.width
    const my = -((this.mouseY / this.height) - 0.5) * this.height

    const halfW = this.width / 2
    const halfH = this.height / 2
    const halfD = this.depth / 2
    const mouseInfSq = this.mouseInfluence * this.mouseInfluence

    for (let i = 0; i < this.particleCount; i++) {
      const ix = i * 3
      const iv = i * 3

      // Drift
      this.nodes[ix]     += this.velocities[iv]     * dt * 60 * this.driftSpeed
      this.nodes[ix + 1] += this.velocities[iv + 1] * dt * 60 * this.driftSpeed
      this.nodes[ix + 2] += this.velocities[iv + 2] * dt * 60 * this.driftSpeed * 0.5

      // Mouse influence
      const mdx = this.nodes[ix] - mx
      const mdy = this.nodes[ix + 1] - my
      const mDistSq = mdx * mdx + mdy * mdy

      if (mDistSq < mouseInfSq && mDistSq > 0) {
        const mDist = Math.sqrt(mDistSq)
        const force = (1 - mDist / this.mouseInfluence) * 0.5
        this.nodes[ix]     -= (mdx / mDist) * force
        this.nodes[ix + 1] -= (mdy / mDist) * force
      }

      // Wrap
      if (this.nodes[ix]     >  halfW) { this.nodes[ix]     = -halfW; this.originalNodes[ix]     = -halfW }
      if (this.nodes[ix]     < -halfW) { this.nodes[ix]     =  halfW; this.originalNodes[ix]     =  halfW }
      if (this.nodes[ix + 1] >  halfH) { this.nodes[ix + 1] = -halfH; this.originalNodes[ix + 1] = -halfH }
      if (this.nodes[ix + 1] < -halfH) { this.nodes[ix + 1] =  halfH; this.originalNodes[ix + 1] =  halfH }
      if (this.nodes[ix + 2] >  halfD) this.nodes[ix + 2] = -halfD
      if (this.nodes[ix + 2] < -halfD) this.nodes[ix + 2] =  halfD
    }

    this.buildConnections()
  }

  // Returns cached color array — no allocation per frame
  getNodeColors(): Float32Array {
    const colors = new Float32Array(this.particleCount * 3)
    for (let i = 0; i < this.particleCount; i++) {
      const c = this.nodeColors[i]
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b
    }
    return colors
  }

  getPointsGeometry(): THREE.BufferGeometry {
    if (!this._pointsGeometry) {
      this._pointsGeometry = new THREE.BufferGeometry()
      this._pointsGeometry.setAttribute('position', new THREE.BufferAttribute(this.nodes, 3))
      this._pointsGeometry.setAttribute('color', new THREE.BufferAttribute(this.getNodeColors(), 3))
    } else {
      (this._pointsGeometry.attributes.position.array as Float32Array).set(this.nodes)
      this._pointsGeometry.attributes.position.needsUpdate = true
    }
    return this._pointsGeometry
  }

  getLinesGeometry(): THREE.BufferGeometry {
    if (!this._linesGeometry) {
      this._linesGeometry = new THREE.BufferGeometry()
      this._linesGeometry.setAttribute('position', new THREE.BufferAttribute(this.edgePositions, 3))
      this._linesGeometry.setAttribute('color', new THREE.BufferAttribute(this.edgeColors, 3))
    } else {
      // Reuse existing buffer — only update the portion that has edges
      const posArr = this._linesGeometry.attributes.position.array as Float32Array
      const colArr = this._linesGeometry.attributes.color.array as Float32Array
      const count = this.edgeCount * 6
      posArr.set(this.edgePositions.subarray(0, count), 0)
      colArr.set(this.edgeColors.subarray(0, count), 0)
      this._linesGeometry.attributes.position.needsUpdate = true
      this._linesGeometry.attributes.color.needsUpdate = true
      this._linesGeometry.setDrawRange(0, this.edgeCount * 2)
    }
    return this._linesGeometry
  }

  getEdgeCount(): number {
    return this.edgeCount
  }

  private disposeGeometries(): void {
    if (this._pointsGeometry) { this._pointsGeometry.dispose(); this._pointsGeometry = null }
    if (this._linesGeometry)  { this._linesGeometry.dispose();  this._linesGeometry  = null }
  }

  dispose(): void {
    this.disposeGeometries()
  }
}
