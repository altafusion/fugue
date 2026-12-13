import type { MaybeRefOrGetter, Ref } from 'vue'
import type { DockPosition } from '../lib/floating-dock-position'
import { useDraggable, useLocalStorage } from '@vueuse/core'
import { computed, toValue } from 'vue'
import { clampDockPosition, clampPercent, DEFAULT_DOCK_POSITION, dockPlacement, freeDockFromCorner, freeDockPlacement, leftEdgeToPercent, rightAnchoredPlacement } from '../lib/floating-dock-position'

/** Arrow keys move the bar by this many percent of the room it has; Shift makes it five times that. */
const KEY_STEP_PERCENT = 4

export interface DraggableDockOptions {
  storageKey: string
  /** Where a horizontal dock starts, 0 (flush left) to 100 (flush right). */
  defaultPercent?: number
  margin?: number
  /** `x` (default): sideways only, one percentage. `free`: anywhere on the page, two fractions from the right and bottom edges. */
  drag?: MaybeRefOrGetter<'x' | 'free'>
  /** Place a sideways dock by its right edge, so it can grow to the left without its grip moving. */
  expandLeft?: MaybeRefOrGetter<boolean>
  /** Where a free dock starts. */
  defaultPosition?: DockPosition
}

/** A saved value is a number (sideways) or `{ x, y }` (free); both are plain JSON, and the sideways one is what older versions wrote. */
const serializer = {
  read: (raw: string): unknown => {
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  },
  write: (value: unknown) => JSON.stringify(value),
}

/**
 * Drag a bar along the bottom of the viewport (sideways only, or anywhere with `drag: 'free'`), remembered in the browser under
 * `storageKey`. `el` is the bar and `handle` the part that grabs it (the grip). `area` is the box the bar moves in. VueUse's
 * `useDraggable` does the pointer work (press on the handle, follow the pointer on `window`, stop on release); this turns its
 * pixel position into fractions so the position holds at any viewport size. `onKeydown` moves it with the arrow keys from a
 * focused grip. The bar is placed with CSS only, so nothing is measured and the first paint is already right. A saved value
 * of the wrong shape (another mode's, or hand-edited) falls back to the default.
 */
export function useDraggableDock(
  el: Ref<HTMLElement | null | undefined>,
  handle: Ref<HTMLElement | null | undefined>,
  area: Ref<HTMLElement | null | undefined>,
  options: DraggableDockOptions,
) {
  const { storageKey, defaultPercent = 50, margin = 8, defaultPosition = DEFAULT_DOCK_POSITION } = options
  const free = () => toValue(options.drag) === 'free'
  const expandLeft = () => toValue(options.expandLeft) === true

  const saved = useLocalStorage<unknown>(storageKey, null, { initOnMounted: true, serializer })

  // A damaged or hand-edited saved value must not move the bar off the page: read it through the clamps.
  const percent = computed(() => clampPercent(saved.value, defaultPercent))
  const position = computed(() => clampDockPosition(saved.value, defaultPosition))
  const dockStyle = computed(() => {
    if (free())
      return freeDockPlacement(position.value, margin)
    return expandLeft()
      ? rightAnchoredPlacement(1 - percent.value / 100, margin)
      : dockPlacement(percent.value, margin)
  })

  const { isDragging: dragging } = useDraggable(el, {
    handle,
    // Cancelling the press keeps the page from starting a text selection or a native drag under the pointer.
    preventDefault: true,
    // `x` and `y` are the bar's top-left corner in viewport pixels; fractions are measured inside `area`, the box the bar moves in.
    onMove: ({ x, y }) => {
      const box = area.value?.getBoundingClientRect()
      const size = el.value?.getBoundingClientRect()
      if (!box || !size)
        return
      if (free()) {
        saved.value = freeDockFromCorner({
          left: x - box.left,
          top: y - box.top,
          width: size.width,
          height: size.height,
          areaWidth: box.width,
          areaHeight: box.height,
          margin,
          fallback: defaultPosition,
        })
      } else if (expandLeft()) {
        const room = box.width - margin * 2 - size.width
        if (room > 0)
          saved.value = (1 - Math.min(Math.max((box.width - (x - box.left) - size.width - margin) / room, 0), 1)) * 100
      } else {
        saved.value = leftEdgeToPercent({
          leftEdgePx: x - box.left,
          dockWidth: size.width,
          viewportWidth: box.width,
          margin,
        })
      }
    },
  })

  function onKeydown(event: KeyboardEvent) {
    const step = KEY_STEP_PERCENT * (event.shiftKey ? 5 : 1)
    if (free()) {
      // The fractions are measured from the right and bottom edges, so left and up grow them.
      const move = ({
        ArrowLeft: [step, 0],
        ArrowRight: [-step, 0],
        ArrowUp: [0, step],
        ArrowDown: [0, -step],
      } as Record<string, [number, number]>)[event.key]
      if (!move)
        return
      event.preventDefault()
      saved.value = clampDockPosition({ x: position.value.x + move[0] / 100, y: position.value.y + move[1] / 100 }, defaultPosition)
      return
    }
    const next = {
      ArrowLeft: percent.value - step,
      ArrowRight: percent.value + step,
      Home: 0,
      End: 100,
    }[event.key]
    if (next === undefined)
      return
    event.preventDefault()
    saved.value = clampPercent(next)
  }

  return {
    percent,
    position,
    dragging,
    dockStyle,
    onKeydown,
  }
}
