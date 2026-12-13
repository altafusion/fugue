import { describe, expect, it } from 'vitest'
import { clampDockPosition, clampPercent, DEFAULT_DOCK_POSITION, dockPlacement, freeDockFromCorner, freeDockPlacement, leftEdgeToPercent, rightAnchoredPlacement, snapToCenter } from './floating-dock-position'

describe('snapToCenter', () => {
  it('snaps near the middle and leaves the rest', () => {
    expect(snapToCenter(51)).toBe(50)
    expect(snapToCenter(48.5)).toBe(50)
    expect(snapToCenter(53)).toBe(53)
  })
})

describe('dockPlacement', () => {
  it('pairs left and translate so the bar stays inside the viewport', () => {
    expect(dockPlacement(0)).toEqual({ left: 'calc(8px + (100% - 16px) * 0)', transform: 'translateX(-0%)' })
    expect(dockPlacement(100).transform).toBe('translateX(-100%)')
  })
})

describe('leftEdgeToPercent', () => {
  const base = { dockWidth: 200, viewportWidth: 1000, margin: 8 }
  it('inverts the placement', () => {
    expect(leftEdgeToPercent({ ...base, leftEdgePx: 8 })).toBe(0)
    expect(leftEdgeToPercent({ ...base, leftEdgePx: 792 })).toBe(100)
    expect(leftEdgeToPercent({ ...base, leftEdgePx: 400 })).toBe(50)
  })
  it('clamps outside the viewport', () => {
    expect(leftEdgeToPercent({ ...base, leftEdgePx: -50 })).toBe(0)
    expect(leftEdgeToPercent({ ...base, leftEdgePx: 2000 })).toBe(100)
  })
  it('stays centred when the bar fills the viewport', () => {
    expect(leftEdgeToPercent({ leftEdgePx: 0, dockWidth: 400, viewportWidth: 300 })).toBe(50)
  })
})

describe('clampPercent', () => {
  it('keeps a valid percentage and limits the rest to 0 to 100', () => {
    expect(clampPercent(30)).toBe(30)
    expect(clampPercent(-5)).toBe(0)
    expect(clampPercent(250)).toBe(100)
  })
  it('falls back when the value is not a finite number', () => {
    expect(clampPercent(Number.NaN)).toBe(50)
    expect(clampPercent('abc', 20)).toBe(20)
    expect(clampPercent(undefined, 20)).toBe(20)
    expect(clampPercent(Number.POSITIVE_INFINITY, 20)).toBe(20)
  })
})

describe('free dock position', () => {
  const area = {
    areaWidth: 1000,
    areaHeight: 800,
    width: 200,
    height: 40,
    margin: 8,
  }

  it('is 0 flush against the right and bottom edges and 1 flush against the left and top', () => {
    // right edge at 1000 - 8, so left = 1000 - 8 - 200 = 792; bottom edge at 800 - 8, so top = 752
    expect(freeDockFromCorner({ ...area, left: 792, top: 752 })).toEqual({ x: 0, y: 0 })
    expect(freeDockFromCorner({ ...area, left: 8, top: 8 })).toEqual({ x: 1, y: 1 })
  })

  it('clamps a corner dragged past the page', () => {
    expect(freeDockFromCorner({ ...area, left: 5000, top: 5000 })).toEqual({ x: 0, y: 0 })
    expect(freeDockFromCorner({ ...area, left: -300, top: -300 })).toEqual({ x: 1, y: 1 })
  })

  it('falls back to the default on an axis with no room', () => {
    const result = freeDockFromCorner({ ...area, width: 990, left: 0, top: 8 })
    expect(result.x).toBe(DEFAULT_DOCK_POSITION.x)
    expect(result.y).toBe(1)
  })

  it('is the inverse of the placement', () => {
    const { x, y } = { x: 0.3, y: 0.6 }
    const width = 200
    const height = 40
    // The CSS puts the right edge at m + x * room from the right, then translates by x * width.
    const rightEdge = 8 + x * (1000 - 16 - width)
    const bottomEdge = 8 + y * (800 - 16 - height)
    const result = freeDockFromCorner({ ...area, left: 1000 - rightEdge - width, top: 800 - bottomEdge - height })
    expect(result.x).toBeCloseTo(x)
    expect(result.y).toBeCloseTo(y)
  })

  it('clamps each fraction and replaces a damaged value with the default', () => {
    expect(clampDockPosition({ x: 2, y: -1 })).toEqual({ x: 1, y: 0 })
    expect(clampDockPosition({ x: 'a', y: Number.NaN })).toEqual(DEFAULT_DOCK_POSITION)
    expect(clampDockPosition(null)).toEqual(DEFAULT_DOCK_POSITION)
    expect(clampDockPosition(42)).toEqual(DEFAULT_DOCK_POSITION)
    expect(clampDockPosition({ x: 0.2 }, { x: 0, y: 0.5 })).toEqual({ x: 0.2, y: 0.5 })
  })

  it('places by right and bottom with a matching translate', () => {
    expect(freeDockPlacement({ x: 0, y: 1 }, 8)).toEqual({
      right: 'calc(8px + (100% - 16px) * 0)',
      bottom: 'calc(8px + (100% - 16px) * 1)',
      transform: 'translate(0%, 100%)',
    })
    expect(rightAnchoredPlacement(0.5, 16)).toEqual({
      right: 'calc(16px + (100% - 32px) * 0.5)',
      transform: 'translateX(50%)',
    })
  })
})
