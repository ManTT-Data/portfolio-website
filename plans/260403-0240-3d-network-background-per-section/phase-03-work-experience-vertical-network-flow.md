# Phase 03: Work Experience — Vertical Network Flow

**Priority:** Medium
**Status:** Pending
**Depends on:** Phase 01

## Overview
Vertical flowing network strands behind the work experience timeline. Nodes drift downward like data flowing through a network.

## Key Insights
- Timeline already has a central rail — network should complement, not compete
- Vertical flow direction matches the career progression (top = present, bottom = past)
- Nodes pulse brighter when scrolled into view
- Fewer particles than Hero (100-150) to avoid visual overload

## Requirements
- Full-section canvas behind timeline
- Vertical particle flow (bottom-to-top or top-to-bottom)
- Scroll-triggered brightness increase on nearby nodes
- Connections form as nodes pass each other
- Colors: cyan-purple gradient matching Hero

## Related Code Files

### Create
- `components/three/work-experience-network-background.tsx`

### Modify
- `components/WorkExperienceSection.tsx` — Place canvas behind timeline

## Architecture

### Flow System
- Particles spawn at bottom, drift upward (or vice versa)
- Each particle has a `y` velocity component
- When particle exits top, respawn at bottom with new random `x`, `z`
- Connections form between nearby particles (distance < 120px)

### Scroll Integration
- Use `useScroll` from Framer Motion or native `window.scrollY`
- Particles within viewport center get brightness boost (+0.3 alpha)
- Smooth transition for brightness changes

### Scene Setup
```
Scene
├── Points (120 particles, vertical movement)
├── LineSegments (dynamic connections)
└── Camera: OrthographicCamera (fixed)
```

## Implementation Steps

1. **Create `work-experience-network-background.tsx`**
   - Particle count: 120 (desktop), 60 (mobile)
   - Connection distance: 120
   - Flow direction: bottom-to-top
   - Flow speed: 0.8-1.2 px/frame
   - Respawn at bottom when exiting top
   - Scroll position affects particle brightness

2. **Integrate into WorkExperienceSection**
   - Absolute canvas behind content
   - z-index: 0 (below timeline cards)
   - Ensure timeline cards remain clickable

3. **Performance**
   - Throttle scroll listener (16ms)
   - Use `useRef` for scroll position
   - Connections rebuilt every 15 frames

## Todo List
- [ ] Create work-experience-network-background.tsx
- [ ] Implement vertical flow animation
- [ ] Add scroll-based brightness
- [ ] Integrate into WorkExperienceSection
- [ ] Test scroll performance

## Success Criteria
- Particles flow vertically in background
- Scroll position visibly affects particle brightness
- Timeline content remains fully interactive
- Consistent frame rate during scroll
