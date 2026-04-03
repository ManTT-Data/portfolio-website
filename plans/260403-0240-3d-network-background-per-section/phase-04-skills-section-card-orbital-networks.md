# Phase 04: Skills Section — Card-Level Orbital Networks

**Priority:** Medium
**Status:** Pending
**Depends on:** Phase 01

## Overview
Each of the 5 skill cards gets its own small orbital network animation. The network orbits around the card's icon area.

## Key Insights
- Per-card networks are independent (5 separate Three.js canvases or 1 scene with 5 groups)
- Each network uses the card's accent color
- Orbital motion: nodes revolve around a central point
- Minimal particles per card (15-20) for performance

## Requirements
- 5 small canvas regions (positioned over each skill card)
- Orbital particle system per card
- Color matches card's `color` prop: Python/Go (cyan), NestJS/Docker (purple), PostgreSQL (orange)
- Hover effect: increase orbit speed + brightness
- Non-intrusive: stays within card bounds

## Related Code Files

### Create
- `components/three/skills-network-background.tsx` — Renders 5 orbital networks
- `components/three/skill-orbital-network.tsx` — Single card orbital (reusable)

### Modify
- `components/SkillsSection.tsx` — Overlay canvases on skill cards

## Architecture

### Per-Card Network
```
Scene per card
├── Points (15 nodes orbiting center)
├── LineSegments (connections between nearby orbiting nodes)
└── Animation: nodes orbit at varying radii + speeds
```

### Colors Mapping
| Skill | Color | Hex |
|-------|-------|-----|
| Python | Cyan | `#00D4FF` |
| Go | Cyan | `#06B6D4` |
| NestJS | Purple | `#8B5CF6` |
| Docker | Purple | `#7C3AED` |
| PostgreSQL | Orange | `#F97316` |

### Approach Options
1. **5 separate canvases**: One `<canvas>` per card, positioned absolutely
   - Pros: independent, isolated
   - Cons: 5 renderers = more memory/CPU

2. **1 scene, 5 groups**: Single scene with 5 particle groups
   - Pros: single renderer, easier color management
   - Cons: all render together even if card not in viewport

**Decision: Option 1** — 5 independent small canvases (lightweight, viewport culling built-in)

## Implementation Steps

1. **Create `skill-orbital-network.tsx`**
   - Props: `color`, `size`, `particleCount`
   - Orbital animation: nodes follow circular paths at varying radii (20-60px from center)
   - Each node has unique orbit speed and phase offset
   - Connections form between nodes < 40px apart
   - Hover state: `isHovered` prop increases speed 1.5x + brightness

2. **Create `skills-network-background.tsx`**
   - Renders 5 `SkillOrbitalNetwork` components
   - Positions each over corresponding skill card (use card ref positions)
   - Passes card's accent color

3. **Integrate into SkillsSection**
   - Wrap skill cards in relative container
   - Overlay orbital networks at card icon positions
   - Use `useRef` + `getBoundingClientRect` for positioning

4. **Performance**
   - Each canvas: 15 particles, 30 connections max
   - Separate RAF loops per canvas (each ~60 particles total across all)
   - Total budget: ~75 particles + ~150 connections

## Todo List
- [ ] Create skill-orbital-network.tsx
- [ ] Create skills-network-background.tsx
- [ ] Integrate orbital networks into SkillsSection
- [ ] Implement hover speed boost
- [ ] Test all 5 cards render correctly
- [ ] Verify performance (5 simultaneous canvases)

## Success Criteria
- Each skill card has orbiting particles matching its color
- Hover increases orbit speed visibly
- No overlap between card networks
- Smooth animation at 60fps
