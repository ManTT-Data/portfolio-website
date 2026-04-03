'use client'

export type QualityLevel = 'high' | 'medium' | 'low' | 'minimal'

interface DeviceInfo {
  isMobile: boolean
  isLowEnd: boolean
  prefersReducedMotion: boolean
  qualityLevel: QualityLevel
}

let cachedInfo: DeviceInfo | null = null

export function detectDevice(): DeviceInfo {
  if (cachedInfo) return cachedInfo

  if (typeof window === 'undefined') {
    cachedInfo = {
      isMobile: false,
      isLowEnd: false,
      prefersReducedMotion: false,
      qualityLevel: 'high',
    }
    return cachedInfo
  }

  const isMobile = window.innerWidth < 768

  // Check hardware concurrency (CPU cores)
  const isLowEnd = navigator.hardwareConcurrency !== undefined
    ? navigator.hardwareConcurrency <= 4
    : false

  // Check DeviceMemory API (Chrome only)
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  const isLowMemory = memory !== undefined && memory <= 2

  // Check reduced motion preference
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches

  // Determine quality level
  let qualityLevel: QualityLevel = 'high'
  if (prefersReducedMotion) {
    qualityLevel = 'minimal'
  } else if (isMobile && (isLowEnd || isLowMemory)) {
    qualityLevel = 'low'
  } else if (isMobile || isLowEnd || isLowMemory) {
    qualityLevel = 'medium'
  }

  cachedInfo = { isMobile, isLowEnd, prefersReducedMotion, qualityLevel }
  return cachedInfo
}

export function getParticleMultiplier(level: QualityLevel): number {
  switch (level) {
    case 'high': return 1.0
    case 'medium': return 0.5
    case 'low': return 0.25
    case 'minimal': return 0.1
  }
}

export function getConnectionMultiplier(level: QualityLevel): number {
  switch (level) {
    case 'high': return 1.0
    case 'medium': return 0.8
    case 'low': return 0.6
    case 'minimal': return 0
  }
}
