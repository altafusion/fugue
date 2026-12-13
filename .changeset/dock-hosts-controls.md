---
'@altafusion/fugue-ui': minor
---

`FloatingDock` can host a site's own controls, so the dev tools and a site's editing controls share one strip. All additions are opt-in: a `#controls` slot (shown in the bar, left of the label, while open), `expand="left"` (placed by its right and bottom edges, sized to its content, one minimum height) and `drag="free"` (anywhere on the page, saved as `{ x, y }` fractions from the right and bottom edges, arrow keys move it 4 percent). New `defaultPosition` prop and `ui.controls` class slot. Existing docks behave as before.
