# Phase 06: Footer — Minimal Grounded Network

**Priority:** Low
**Status:** Pending
**Depends on:** Phase 01

## Overview
Subtle, sparse network at the bottom of the page. Ground-level aesthetic — nodes float upward slowly like data ascending.

## Key Insights
- Footer is minimal by design — network should be understated
- 40-60 particles only, slow upward drift
- Heavily muted colors (low opacity)
- Fade out at top and bottom edges
- Creates sense of "data always flowing" even at footer

## Requirements
- Full-width canvas, fixed height (~200px)
- Sparse particles (50 nodes)
- Slow upward drift (0.2 px/frame)
- Muted colors: `rgba(255,255,255,0.08)` base
- Subtle connections
- Top fade mask (gradient overlay)

## Related Code Files

### Create
- `components/three/footer-network-background.tsx`

### Modify
- `components/Footer.tsx` — Place canvas above footer content

## Architecture

### Scene Setup
```
Scene
├── Points (50 particles, slow upward drift)
├── LineSegments (sparse connections)
└── Top fade: CSS gradient overlay masking top edge
```

### Animation
- Particles drift upward
- When particle exits top, respawn at bottom
- Respawn with slight random horizontal offset
- Connections very sparse (distance > 200px)

### Visual Treatment
- Base particle color: `rgba(255,255,255,0.15)`
- Edge color: `rgba(255,255,255,0.05)`
- Canvas has CSS `mask-image: linear-gradient(to top, transparent, black)` on top edge

## Implementation Steps

1. **Create `footer-network-background.tsx`**
   - Height: 200px (via CSS or aspect ratio)
   - Particle count: 50
   - Connection distance: 200
   - Drift speed: 0.2 px/frame
   - Respawn at bottom when y > canvas height

2. **Integrate into Footer**
   - Position above footer content
   - Apply fade mask via CSS
   - Ensure links remain clickable

3. **Performance**
   - Minimal particles = negligible cost
   - Single RAF loop

## Todo List
- [ ] Create footer-network-background.tsx
- [ ] Implement upward drift + respawn
- [ ] Add top-edge fade mask
- [ ] Integrate into Footer
- [ ] Test link accessibility

## Success Criteria
- Subtle network visible in footer
- Very low visual weight (doesn't distract)
- Links remain fully clickable
- Fade mask smooth at top edge
