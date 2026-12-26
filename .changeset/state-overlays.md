---
"@cyoda/workflow-react": minor
---

Let the host show runtime facts on states and follow the selection (#77).

- New `stateOverlays` prop, keyed by workflow name and state code: a short
  `label` (such as an entity count) and a `marked` flag (such as "the entity is
  here now"), each with accessible text that doubles as the tooltip. Overlays
  work in every mode, are live after mount, and never change node sizes, the
  layout, the viewport or the selection. New `StateOverlay` and `StateOverlays`
  type exports.
- New `onSelectionChange` prop, called with the `Selection` on every selection
  and with `null` when it is cleared.
- `Enter` / `Space` on a focused state or transition now selects it like a
  click, in every mode, and so opens the inspector. Before, the key press never
  reached the editor.
- New messages: `canvas.markedState` and `help.shortcutSelect`.
