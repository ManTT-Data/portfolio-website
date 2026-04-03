# Phase 07: Performance Optimization & Mobile Fallback

**Priority:** Critical
**Status:** Pending
**Depends on:** Phase 01-06

## Overview
Ensure all 3D backgrounds perform well across devices. Add mobile-specific fallbacks and viewport-based rendering.

## Key Insights
- Three.js on mobile can be heavy — need adaptive quality
- User may be on low-end laptop — reduce particles dynamically
- Some users may prefer reduced motion — respect `prefers-reduced-motion`
- Viewport culling: only animate canvases in viewport

## Requirements
- Viewport-based rendering (pause when section not visible)
- `prefers-reduced-motion` support (disable or simplify animations)
- Adaptive particle count based on device performance
- Lazy loading per section

## Adaptive Quality Levels

| Level | Particle Count | Connection Distance | Animation |
|-------|---------------|-------------------|-----------|
| High | 100% | 100% | Full |
| Medium | 50% | 80% | Simplified |
| Low | 25% | 60% | Static/fade only |
| Minimal | 10 nodes | N/A | CSS only |

## Detection Strategy
```typescript
// Device capability detection
const getQualityLevel = () => {
  if (prefersReducedMotion) return 'minimal'
  if (isMobile) return 'low'
  if (isLowEndDevice) return 'medium'
  return 'high'
}
```

## Implementation Steps

1. **Create `lib/three/device-detection.ts`**
   - `isMobile`: `window.innerWidth < 768`
   - `isLowEnd`: check `navigator.hardwareConcurrency <= 4` or use DeviceMemory API
   - `prefersReducedMotion`: `window.matchMedia('(prefers-reduced-motion: reduce)')`

2. **Update `use-three-network.ts`**
   - Accept `qualityLevel` parameter
   - Scale `particleCount` and `connectionDistance` based on level
   - For `minimal`: return static CSS animation instead of Three.js

3. **Add viewport-based rendering**
   - Use `IntersectionObserver` per section canvas
   - Pause RAF when section not visible (`isVisible` flag)
   - Resume when visible again

4. **Implement reduced motion fallback**
   - For `prefers-reduced-motion: reduce`:
     - Hero: static particle positions, subtle CSS pulse
     - Other sections: hide canvas, show subtle gradient instead

5. **Lazy load section canvases**
   - Each section canvas loaded via `next/dynamic`
   - Only Hero loads immediately (above fold)
   - Others load when user scrolls near

## Todo List
- [ ] Create device-detection.ts
- [ ] Update use-three-network with quality levels
- [ ] Add IntersectionObserver to pause off-viewport canvases
- [ ] Implement prefers-reduced-motion fallback
- [ ] Lazy load non-hero canvases
- [ ] Test on mobile device
- [ ] Test with reduced motion preference
- [ ] Performance audit (Lighthouse)

## Success Criteria
- Lighthouse performance score > 80 on desktop
- Lighthouse performance score > 60 on mobile
- No jank during scroll on mid-range devices
- Reduced motion users see graceful static fallback
- All sections load without blocking main thread
