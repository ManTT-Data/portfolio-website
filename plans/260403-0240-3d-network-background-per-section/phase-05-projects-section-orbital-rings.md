# Phase 05: Projects Section — Orbital Rings Background

**Priority:** Medium
**Status:** Pending
**Depends on:** Phase 01

## Overview
Orbital ring network around the project carousel. Particles form rings that orbit the central "planet" (active project).

## Key Insights
- Projects already has planet/carousel visual — network should enhance not replace
- Ring system: 2-3 concentric orbital rings
- Particles on rings rotate at different speeds
- Connections form between rings at intersection points
- Reacts to carousel navigation (ring orientation shifts on project change)

## Requirements
- Full-section canvas behind carousel
- 2-3 orbital rings with 30-50 particles total
- Ring rotation synced to active project
- Connection lines between ring particles
- Colors: secondary palette (`#F97316`, `#22D3EE`, `#A78BFA`)

## Related Code Files

### Create
- `components/three/projects-network-background.tsx`

### Modify
- `components/ProjectsSection.tsx` — Place canvas, pass active project index

## Architecture

### Ring System
```
Scene
├── Ring 1: radius 200px, 20 particles, speed 0.01 rad/frame
├── Ring 2: radius 280px, 15 particles, speed 0.007 rad/frame (opposite)
├── Ring 3: radius 350px, 15 particles, speed 0.005 rad/frame
└── LineSegments: connect ring particles within 100px
```

### Sync with Carousel
- Receive `activeProjectIndex` prop
- When index changes, ring tilt angle shifts (rotate around Y-axis by ±15deg)
- Smooth transition via lerp

### Colors
- Inner ring: orange `#F97316`
- Middle ring: cyan `#22D3EE`
- Outer ring: purple `#A78BFA`
- Edge opacity: 0.2

## Implementation Steps

1. **Create `projects-network-background.tsx`**
   - Props: `activeProjectIndex`
   - 3 orbital rings with configurable radii and speeds
   - Particles positioned on ring circumference
   - Animation: update each particle's angle += speed, then compute x,y from angle + radius
   - Build connections between nearby particles across rings
   - Lerp ring tilt based on `activeProjectIndex`

2. **Integrate into ProjectsSection**
   - Pass `activeIndex` state to canvas
   - Canvas positioned behind carousel container
   - Ensure carousel navigation still works

3. **Performance**
   - Only 50 particles total
   - Connection check: O(n²) on 50 particles = 1225 checks/frame — acceptable
   - Throttle project index changes (debounce 200ms)

## Todo List
- [ ] Create projects-network-background.tsx
- [ ] Implement 3-ring orbital system
- [ ] Add project index sync
- [ ] Integrate into ProjectsSection
- [ ] Test carousel navigation
- [ ] Verify ring transitions are smooth

## Success Criteria
- 3 orbital rings visible behind carousel
- Rings rotate at different speeds
- Project navigation causes subtle ring tilt change
- Carousel content remains fully interactive
