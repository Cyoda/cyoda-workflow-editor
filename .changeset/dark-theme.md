---
"@cyoda/workflow-react": minor
"@cyoda/workflow-viewer": minor
"@cyoda/workflow-monaco": minor
---

Dark theme, and host colours (#106).

- New `theme` prop on `WorkflowEditor`, `WorkflowViewer`, `SaveConfirmModal` and
  `ConflictBanner`: `"light"` (default), `"dark"`, or `{ base, colors }` to
  replace any of 24 colours. It can change after mount without resetting layout,
  viewport or selection. The JSON editor follows it, unless the host sets
  `jsonEditor.editorOptions.theme`.
- New type exports `WorkflowTheme`, `WorkflowThemeBase` and
  `WorkflowThemeColors`. `WorkflowJsonMonacoRuntime` has optional `defineTheme`
  and `setTheme`.
- States now show a keyboard focus ring, and controls use the same ring.
- A selected state with an error or warning now shows that it is selected, and
  states with an issue have a small icon. New messages: `canvas.stateErrors` and
  `canvas.stateWarnings`.
- Warning text, error text on a tint and the version badge are slightly darker
  in the light theme, to meet WCAG AA.
