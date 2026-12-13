/**
 * Pure position math for the Floating Dock. No Vue, no Nuxt.
 * The snap to centre is adapted from `dock-layout.ts` in `devframes/devframe` (MIT).
 *
 * The dock's position is one number, `percent` (0 to 100): 0 is flush left, 100 is flush right, 50 is centred, whatever the
 * bar's width. The bar is placed with CSS only (`left` of `percent` plus a matching `translateX`), so nothing is measured.
 */

/** A percentage within this distance of the middle snaps to 50. */
export const CENTER_SNAP_PERCENT = 2

/** Snap a 0 to 100 percentage to the middle of the viewport when it is close to it. */
export function snapToCenter(percent: number, snap = CENTER_SNAP_PERCENT): number {
  return Math.abs(percent - 50) < snap
    ? 50
    : percent
}

/** A usable percentage: `value` limited to 0 to 100, or `fallback` when it is not a finite number (a damaged saved value). */
export function clampPercent(value: unknown, fallback = 50): number {
  const number = typeof value === 'number'
    ? value
    : Number.NaN
  if (!Number.isFinite(number))
    return fallback
  return Math.min(Math.max(number, 0), 100)
}

/** The CSS `left` and `transform` that place a bar at `percent`, `margin` px from each edge at the extremes. */
export function dockPlacement(percent: number, margin = 8): { left: string, transform: string } {
  return {
    left: `calc(${margin}px + (100% - ${margin * 2}px) * ${percent / 100})`,
    transform: `translateX(-${percent}%)`,
  }
}

/**
 * The percentage that puts the bar's left edge at `leftEdgePx`, the inverse of `dockPlacement`. Clamped to 0 to 100 and
 * snapped to the middle. A bar as wide as the room it has stays at 50.
 */
export function leftEdgeToPercent(params: {
  leftEdgePx: number
  dockWidth: number
  viewportWidth: number
  margin?: number
}): number {
  const { leftEdgePx, dockWidth, viewportWidth, margin = 8 } = params
  const room = viewportWidth - margin * 2 - dockWidth
  if (room <= 0)
    return 50
  const percent = Math.min(Math.max((leftEdgePx - margin) / room * 100, 0), 100)
  return snapToCenter(percent)
}

/*
 * Free placement and expand-left placement.
 *
 * A free dock is two fractions, `x` from the RIGHT edge and `y` from the BOTTOM edge of the area it moves in: 0 is flush against
 * that edge (less the margin), 1 is flush against the opposite one, so it can never leave the page. Placed with CSS only
 * (`right`, `bottom` and a matching `translate`), so nothing is measured to draw it.
 */
export interface DockPosition { x: number, y: number }

/** Where a free dock starts: centred, a little above the bottom edge. */
export const DEFAULT_DOCK_POSITION: DockPosition = { x: 0.5, y: 0.08 }

function unit(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Math.max(value, 0), 1)
    : fallback
}

/** A usable position: each fraction limited to 0 to 1, or its default when damaged (a hand-edited saved value). */
export function clampDockPosition(value: unknown, fallback: DockPosition = DEFAULT_DOCK_POSITION): DockPosition {
  const { x, y } = (typeof value === 'object' && value !== null
    ? value
    : {}) as Partial<DockPosition>
  return {
    x: unit(x, fallback.x),
    y: unit(y, fallback.y),
  }
}

/** The CSS that places a free dock at `position`, `margin` px from each edge at the extremes. */
export function freeDockPlacement({ x, y }: DockPosition, margin = 8): { right: string, bottom: string, transform: string } {
  return {
    right: `calc(${margin}px + (100% - ${margin * 2}px) * ${x})`,
    bottom: `calc(${margin}px + (100% - ${margin * 2}px) * ${y})`,
    transform: `translate(${x * 100}%, ${y * 100}%)`,
  }
}

/** The CSS for a dock that only moves sideways but is placed by its right edge (`expand="left"`); `bottom` comes from a class. */
export function rightAnchoredPlacement(x: number, margin = 8): { right: string, transform: string } {
  return {
    right: `calc(${margin}px + (100% - ${margin * 2}px) * ${x})`,
    transform: `translateX(${x * 100}%)`,
  }
}

/**
 * The position for a dock whose top-left corner is at (`left`, `top`) px inside an area of `areaWidth` by `areaHeight`, the
 * inverse of `freeDockPlacement`. Each fraction is clamped to 0 to 1; a dock as big as the room it has gets the default for that axis.
 */
export function freeDockFromCorner(params: {
  left: number
  top: number
  width: number
  height: number
  areaWidth: number
  areaHeight: number
  margin?: number
  fallback?: DockPosition
}): DockPosition {
  const { left, top, width, height, areaWidth, areaHeight, margin = 8, fallback = DEFAULT_DOCK_POSITION } = params
  const roomX = areaWidth - margin * 2 - width
  const roomY = areaHeight - margin * 2 - height
  return {
    x: roomX > 0
      ? unit((areaWidth - left - width - margin) / roomX, fallback.x)
      : fallback.x,
    y: roomY > 0
      ? unit((areaHeight - top - height - margin) / roomY, fallback.y)
      : fallback.y,
  }
}
