import type { ClassNameValue } from 'tailwind-merge'
import { twMerge } from 'tailwind-merge'

/** Classes a site can add to or override on a {@link FloatingDock}, as Nuxt UI's `ui` prop does: later classes win over the defaults. */
export interface FloatingDockUi {
  /** The rounded bar with the grip and the label button. */
  bar?: ClassNameValue
  /** The box above the bar that holds the default slot (shown while open). */
  panel?: ClassNameValue
  /** The row for the `controls` slot (`expand="left"`, shown while open). */
  controls?: ClassNameValue
}

export const FLOATING_DOCK_BAR_CLASS = 'pointer-events-auto flex w-fit items-center rounded-full border border-primary/40 bg-default p-0.5 shadow-lg'
export const FLOATING_DOCK_PANEL_CLASS = 'pointer-events-auto rounded-xl border border-primary/40 bg-default px-4 py-3 shadow-lg'

/** `expand="left"`: the bar is only the label and grip, one fixed minimum height (about 2.5rem), the same open or closed. */
export const FLOATING_DOCK_BAR_LEFT_CLASS = 'min-h-10 rounded-3xl px-1 py-0.5'
/** The box beside the bar that holds the `controls` slot: the same height floor, wrapping to the room it has. Positioned by the component. */
export const FLOATING_DOCK_CONTROLS_CLASS = 'pointer-events-auto flex min-h-10 w-max flex-wrap items-center gap-x-4 gap-y-2 rounded-3xl border border-primary/40 bg-default px-4 py-1 shadow-lg'

export function floatingDockClasses(ui?: FloatingDockUi, expandLeft = false) {
  return {
    bar: twMerge(FLOATING_DOCK_BAR_CLASS, expandLeft && FLOATING_DOCK_BAR_LEFT_CLASS, ui?.bar),
    panel: twMerge(FLOATING_DOCK_PANEL_CLASS, ui?.panel),
    controls: twMerge(FLOATING_DOCK_CONTROLS_CLASS, ui?.controls),
  }
}
