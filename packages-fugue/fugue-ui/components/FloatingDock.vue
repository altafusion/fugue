<script setup lang="ts">
import type { DockPosition } from '../lib/floating-dock-position'
import type { FloatingDockUi } from './floatingDock.shared'
import { useElementBounding } from '@vueuse/core'
import { nextTick, watch } from 'vue'
import { floatingDockClasses } from './floatingDock.shared'

defineOptions({ name: 'FloatingDock' })

/**
 * A small bar fixed to the bottom of the page that the user drags left and right by its grip (or moves with the arrow keys
 * from the grip). It remembers where it was left. The label button opens and closes the panel, a separate rounded box just
 * above the bar; the default slot is the panel's content. Leave the slot out and the box does not render: the button then only
 * toggles `open`, for a dock that switches something else (a drawer, say). The bar keeps its size and place when the panel opens (the dock
 * has one fixed width and the bar sits centred in it). Needs only Nuxt UI and VueUse. `storageKey` and `label` are
 * required so each dock keeps its own remembered position and names its own button.
 *
 * Three opt-in additions let a site host its own controls next to the bar (all default to the behaviour above):
 * `expand="left"` puts the label first and the grip last (right of the label). The bar is then just the label and the grip, and
 * it is the only thing that sizes the dock, so it never moves or changes size when the dock opens: while open, the `controls`
 * slot appears in a box beside it, to its left, bottom-aligned, wrapping to the room there. When there is not room on the
 * left, the box goes above the bar instead, toward the side with more room. `drag="free"` lets the grip move the dock anywhere
 * on the page, remembered as two fractions from the right and bottom edges (the bar always stays on the page).
 */
const {
  storageKey,
  label,
  defaultPercent = 50,
  bottomClass = 'bottom-20',
  align = 'center',
  margin = 8,
  zIndex = 40,
  expand = 'up',
  drag = 'x',
  defaultPosition,
  ui,
} = defineProps<{
  /** localStorage key the bar's position is remembered under. */
  storageKey: string
  /** Text on the open and close button. */
  label: string
  /** Where the bar starts, as a percentage (0 is flush left, 100 flush right). */
  defaultPercent?: number
  /** Tailwind class for the distance from the bottom edge. It must be visible to the app's Tailwind (a literal class in its source). */
  bottomClass?: string
  /** Which end of the dock's fixed-width box the bar sits at. With `end` and `defaultPercent` 100 the bar's right end meets the page margin. */
  align?: 'start' | 'center' | 'end'
  /** Distance in px from each page edge at the extremes (0 and 100 percent). */
  margin?: number
  /**
   * Stacking level of the whole dock (a number, or any CSS value such as `var(--my-layer)`). The default 40 puts it above page
   * content and sticky bars and below Nuxt UI's modals and overlays (50). Raise it only for chrome that must outrank them.
   */
  zIndex?: number | string
  /**
   * Which way the dock opens. `up` (default): a panel above the bar. `left`: the `controls` slot appears in the bar, left of the
   * label, and the dock is placed by its right edge so the grip stays put.
   */
  expand?: 'up' | 'left'
  /** `x` (default): the grip moves the dock sideways only. `free`: anywhere on the page (the dock is then placed by `bottom` too, so `bottomClass` is ignored). */
  drag?: 'x' | 'free'
  /** Where a `free` dock starts: fractions from the right and bottom edges, 0 flush to that edge and 1 flush to the opposite one. Default `{ x: 0.5, y: 0.08 }`. */
  defaultPosition?: DockPosition
  /** Classes for the `bar`, the `panel` and the `controls` row, merged over the defaults (Nuxt UI's `ui` convention). */
  ui?: FloatingDockUi
}>()

const classes = computed(() => floatingDockClasses(ui, expand === 'left'))

const open = defineModel<boolean>('open', { default: false })

const dock = useTemplateRef<HTMLElement>('dock')
const area = useTemplateRef<HTMLElement>('area')
const grip = useTemplateRef<HTMLElement>('grip')
const { dragging, dockStyle, onKeydown } = useDraggableDock(dock, grip, area, {
  storageKey,
  defaultPercent,
  margin,
  defaultPosition,
  drag: () => drag,
  expandLeft: () => expand === 'left',
})

// `expand="left"`: the controls box opens to the left of the bar, or above it when the left has no room, so it needs to know how
// much room there is. The bar's own position does not depend on it, so nothing here can move the grip.
const CONTROLS_MIN_ROOM_PX = 256
const dockBox = useElementBounding(dock)
const areaBox = useElementBounding(area)
watch([dockStyle, open], () => nextTick(() => {
  dockBox.update()
  areaBox.update()
}), { flush: 'post' })

const controlsPlacement = computed(() => {
  const roomLeft = dockBox.left.value - areaBox.left.value - margin
  const roomRight = areaBox.right.value - dockBox.right.value - margin
  if (roomLeft >= CONTROLS_MIN_ROOM_PX || !dockBox.width.value)
    return { side: 'left' as const, class: 'right-full mr-0.5 bottom-0', maxWidth: `${Math.max(roomLeft - 2, 0)}px` }
  // Above the bar, on the side with more room: the box is flush to the bar's left or right edge and extends away from it.
  const towardLeft = roomLeft >= roomRight
  return {
    side: 'above' as const,
    class: `bottom-full mb-0.5 ${towardLeft ? 'right-0' : 'left-0'}`,
    maxWidth: `${(towardLeft ? roomLeft : roomRight) + dockBox.width.value}px`,
  }
})
</script>

<template>
  <!-- In the body, so no transformed ancestor (a layout shell, a page transition) can become the "fixed" reference. -->
  <Teleport to="body">
    <!--
      The dock sits in a fixed wrapper that covers the page, and is itself only absolute. Nuxt Studio rewrites the inline `left`
      of every `position: fixed` element on the page (to the sidebar's width, or to nothing) whenever it activates or its
      sidebar opens or closes, which wiped the dock's own `left` and threw it off the page on load. The wrapper takes that
      rewrite instead (its `left` then also keeps the dock beside Studio's sidebar), and the dock's percentage is measured in it.
    -->
    <div
      ref="area"
      class="pointer-events-none fixed inset-0"
      :style="{ zIndex }"
    >
      <div
        ref="dock"
        class="pointer-events-none absolute flex flex-col gap-0.5"
        :class="[
          expand === 'left' ? 'w-fit max-w-[calc(100vw-1rem)] items-end' : 'w-56',
          drag === 'free' ? '' : bottomClass,
          { 'select-none': dragging },
        ]"
        :style="dockStyle"
      >
        <div
          v-if="open && $slots.default"
          :class="classes.panel"
          role="group"
          :aria-label="label"
        >
          <slot />
        </div>
        <!-- Out of the bar's flow (absolute), so opening cannot change the bar's size or place. First in the DOM, so Tab order follows the picture. -->
        <div
          v-if="expand === 'left' && open && $slots.controls"
          class="absolute" :class="[classes.controls, controlsPlacement.class]"
          :style="{ maxWidth: controlsPlacement.maxWidth }"
          role="group"
          :aria-label="`${label} controls`"
        >
          <slot name="controls" />
        </div>
        <div
          :class="[classes.bar, expand === 'left' ? 'max-w-full' : { 'self-start': align === 'start', 'self-center': align === 'center', 'self-end': align === 'end' }]"
        >
          <!-- The drag handle is a plain element: pointer events bubble up to it from the button, and no component has to forward them. -->
          <div
            ref="grip"
            class="touch-none rounded-full"
            :class="[dragging ? 'cursor-grabbing' : 'cursor-grab', expand === 'left' ? 'order-last' : '']"
          >
            <UButton
              icon="i-lucide-grip-vertical"
              :aria-label="`Move ${label}`"
              title="Drag, or use the arrow keys"
              color="neutral"
              variant="ghost"
              size="xs"
              class="rounded-full **:cursor-[inherit] cursor-[inherit]"
              @keydown="onKeydown"
            />
          </div>
          <UButton
            :label
            :aria-label="open ? `Close ${label}` : `Open ${label}`"
            :aria-expanded="open"
            color="neutral"
            variant="ghost"
            size="xs"
            class="rounded-full"
            @click="open = !open"
          />
        </div>
      </div>
    </div>
  </Teleport>
</template>
