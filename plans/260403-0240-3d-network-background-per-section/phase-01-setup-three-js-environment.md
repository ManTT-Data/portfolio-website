# Phase 01: Setup Three.js Environment

**Priority:** Critical
**Status:** Pending

## Overview
Install Three.js dependencies, create shared utilities, and ensure SSR-safe canvas wrapper.

## Requirements
- Install `three` and `@types/three`
- SSR-safe dynamic import pattern
- Cleanup on unmount (prevent memory leaks)
- TypeScript support

## Related Code Files

### Create
- `hooks/use-three-network.ts` — Shared particle network logic
- `lib/three/particle-engine.ts` — Core particle system class
- `components/ui/three-canvas.tsx` — SSR-safe canvas wrapper

## Implementation Steps

1. **Install dependencies**
   ```bash
   npm install three @types/three
   ```

2. **Create `lib/three/particle-engine.ts`** — Core class handling:
   - `nodes: Float32Array` (x, y, z per node)
   - `velocities: Float32Array`
   - `edges: Uint16Array` (connection pairs)
   - `initParticles(count, width, height)` — Random positions
   - `buildConnections(maxDist)` — Connect nodes within threshold
   - `update(delta, mouseX, mouseY)` — Physics simulation
   - `getPointsGeometry()` — Returns BufferGeometry for Points
   - `getLineGeometry()` — Returns BufferGeometry for LineSegments
   - Dispose method for cleanup

3. **Create `components/ui/three-canvas.tsx`**:
   - `'use client'` + `dynamic import` wrapper
   - Props: `className`, `style`, `zIndex`, children
   - Refs: `renderer`, `scene`, `camera`, `animationId`
   - Cleanup on unmount: `renderer.dispose()`, `cancelAnimationFrame`
   - Handle resize via ResizeObserver

4. **Create `hooks/use-three-network.ts`**:
   - Props: `particleCount`, `connectionDistance`, `mouseInfluence`, `colors`
   - Returns: `{ engine, init, dispose }`
   - Handles resize, mouse tracking, RAF loop

## Todo List
- [ ] Install three + @types/three
- [ ] Implement particle-engine.ts
- [ ] Implement three-canvas.tsx
- [ ] Implement use-three-network.ts
- [ ] Test SSR safety (dev/build)

## Success Criteria
- `npm run build` passes without errors
- Canvas renders without hydration warnings
- No memory leaks on navigation

## Risk Assessment
- **SSR conflict**: Use `next/dynamic` with `ssr: false` — mitigated
- **Bundle size**: Three.js is large — use dynamic import to split chunks
- **Mobile performance**: Defer heavy rendering, reduce particle count
