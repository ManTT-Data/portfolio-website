# Plan: 3D Network Background Per Section

**Project:** Portfolio Website - Add Three.js 3D particle network backgrounds
**Date:** 2026-04-03
**Context:** Backend Engineer portfolio with 5 sections: Hero, Skills, Projects, Work Experience, Footer

## Sections & Background Strategy

| Section | Canvas Strategy | Particle Style | Color Theme |
|---------|----------------|----------------|-------------|
| **Hero** | Full-section overlay (absolute, behind content) | Dense constellation (300+ nodes), mouse parallax, slow drift | Cyan-Purple gradient (`#00D4FF` → `#8B5CF6`) |
| **Skills** | Contained card-level (5 floating canvases) | 5 small orbital networks per skill card | Each card matches its skill color |
| **Projects** | Carousel peripheral (absolute overlay, pointer-events:none) | Orbital rings with connected nodes, rotates with carousel | Secondary color palette |
| **Work Experience** | Timeline flow (absolute, behind timeline) | Vertical flowing network strands, nodes pulse on scroll | Cyan-purple gradient |
| **Footer** | Minimal footer network (bottom fade) | Sparse, grounded network nodes | Subtle muted tones |

## Architecture

### Shared
- `hooks/use-three-network.ts` — Shared particle simulation logic (buffer geometry, connections, mouse tracking)
- `lib/three/particle-engine.ts` — Core particle system: nodes, edges, colors, animation params
- `components/ui/three-canvas.tsx` — Reusable canvas wrapper with SSR safety + cleanup

### Per-Section Components
- `components/three/HeroNetworkBackground.tsx`
- `components/three/SkillsNetworkBackground.tsx`
- `components/three/ProjectsNetworkBackground.tsx`
- `components/three/WorkExperienceNetworkBackground.tsx`
- `components/three/FooterNetworkBackground.tsx`

## Phases

1. **Setup** — Install `three`, `@types/three`; create shared hooks & canvas wrapper
2. **Hero** — Full-section constellation network with mouse parallax
3. **Work Experience** — Vertical flowing network strands
4. **Skills** — Card-level orbital networks
5. **Projects** — Carousel peripheral orbital rings
6. **Footer** — Minimal grounded network
7. **Integration & Performance** — Lazy loading, on-demand rendering, mobile fallback

## Key Technical Decisions
- Use `BufferGeometry` + `Points` + `LineSegments` for GPU-efficient rendering
- Custom `ShaderMaterial` for glow edges (fat lines)
- SSR-safe via dynamic import + `'use client'`
- Performance: render only when section in viewport (IntersectionObserver)
- Mobile: reduced particle count + simplified animation
