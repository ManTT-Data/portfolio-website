# Phase 02: Hero Section — Constellation Network

**Priority:** High
**Status:** Pending
**Depends on:** Phase 01

## Overview
Full-section Three.js canvas behind Hero content. Dense constellation network with mouse parallax and slow ambient drift.

## Key Insights
- Hero is the first thing users see — should be visually striking
- Mouse parallax creates depth and interactivity
- 300+ nodes with connections within 150px threshold
- Colors: cyan (`#00D4FF`) + purple (`#8B5CF6`) gradient effect

## Requirements
- Full viewport coverage (absolute, behind content)
- z-index behind all Hero content elements
- Mouse position affects particle drift direction
- Slow continuous animation (0.5px/sec drift)
- Responsive: reduce particles on mobile
- Canvas is `pointer-events: none`

## Related Code Files

### Create
- `components/three/hero-network-background.tsx` — Hero-specific canvas

### Modify
- `components/HeroSection.tsx` — Import and place canvas behind content

## Architecture

### Scene Setup
```
Scene
├── Points (300 nodes, cyan-purple gradient via vertex colors)
├── LineSegments (edges, low opacity ~0.15)
└── Camera: OrthographicCamera (or PerspectiveCamera with no rotation)
```

### Animation Loop
1. Update particle velocities (slow drift + mouse influence)
2. Update node positions
3. Rebuild connections (every 10 frames for performance)
4. Render

### Colors
- Node colors: mix of `#00D4FF` and `#8B5CF6` with random interpolation
- Edge colors: white with 0.1-0.2 opacity
- Glow effect: achieved via CSS `filter: blur()` on canvas or post-processing

## Implementation Steps

1. **Create `components/three/hero-network-background.tsx`**
   - Use `useThreeNetwork` hook from Phase 01
   - Set `particleCount: 300` (desktop), `100` (mobile via `useMediaQuery`)
   - Set `connectionDistance: 150`
   - Mouse influence radius: 200px
   - Drift speed: 0.3-0.5
   - Colors: `['#00D4FF', '#8B5CF6', '#06B6D4', '#7C3AED']`

2. **Integrate into HeroSection**
   - Import via `dynamic(() => import(...), { ssr: false })`
   - Place as first child inside `<section>`, absolute positioned
   - Ensure `pointer-events: none`

3. **Performance optimization**
   - Use `useRef` for Three.js objects (no re-renders)
   - `requestAnimationFrame` loop
   - Disconnect mouse listener on unmount

## Todo List
- [ ] Create hero-network-background.tsx
- [ ] Integrate into HeroSection.tsx
- [ ] Test mouse parallax effect
- [ ] Verify mobile fallback (reduced particles)
- [ ] Check performance on low-end devices

## Success Criteria
- Canvas covers full Hero section
- Particles drift smoothly at 60fps
- Mouse movement causes visible parallax shift
- No jank or frame drops
- Edge connections visible but subtle
