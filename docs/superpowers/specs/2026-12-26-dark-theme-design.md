# Dark theme for WorkflowEditor and WorkflowViewer (#106)

**Status:** palette, token list and scope approved by Paul on 2026-12-26. Ships in the `workflow-react` 0.8.0 release.
**Packages:** `@cyoda/workflow-viewer` (owns the tokens), `@cyoda/workflow-react`, `@cyoda/workflow-monaco` (types only). No canonical-model change.

## Why

The env dashboard switches between light and dark at runtime and embeds the editor read-only (`inspect`). Its dark panels are `#1E2A3A`; a light editor is a glaring panel there.

## API

```tsx
<WorkflowEditor theme="dark" />
<WorkflowEditor theme={{ base: "dark", colors: { accent: "#A78BFA" } }} />
<WorkflowViewer theme="dark" />
<SaveConfirmModal theme="dark" /> <ConflictBanner theme="dark" />
```

- Default is `"light"`. The prop is live: a change must not reset layout, viewport, selection or undo history.
- `SaveConfirmModal` and `ConflictBanner` take their own `theme` because hosts render them outside the editor.
- Colours are `#RGB` / `#RRGGBB`. Anything else is ignored, because Monaco and the derivation need concrete values.

## Tokens (24)

| Token | Light | Dark | | Token | Light | Dark |
|---|---|---|---|---|---|---|
| canvas | #FFFFFF | #111820 | | selection | #0F172A | #F1F4F8 |
| surface | #FFFFFF | #1E2631 | | focus | #2563EB | #A7C4FE |
| surfaceMuted | #F8FAFC | #181F29 | | stateDefault | #7DD3FC | #3D97C1 |
| border | #CBD5E1 | #6C7787 | | stateInitial | #059669 | #49C895 |
| text | #0F172A | #E8EBF1 | | stateTerminal | #FDA4AF | #CA6477 |
| textMuted | #475569 | #ADB7C4 | | edgeAutomated | #64748B | #B1BFD1 |
| accent | #2563EB | #739EFC | | edgeManual | #8B5CF6 | #8760EB |
| onAccent | #FFFFFF | #111820 | | edgeConditional | #F59E0B | #F2C35E |
| danger | #DC2626 | #FC6E63 | | edgeProcessing | #0EA5E9 | #43BEFD |
| warning | #D97706 | #FCA14E | | edgeTerminal | #FB7185 | #E77687 |
| info | #1D4ED8 | #A1C1E4 | | edgeLoop | #14B8A6 | #9AF2DE |
| marker | #4338CA | #6D65EF | | edgeDisabled | #CBD5E1 | #657184 |

State and edge tokens are documented as advanced: they carry the diagram's meaning, which matches the Launchpad diagram in light.

## How it works

- Every other colour (fills, tints, chips, dividers, shadows) is an internal role with an explicit value per base theme. An overridden token re-derives the roles that depend on it in OKLab: neutrals move by the same offset, tints keep their lightness and take the new hue. With no override the values are exact, so light stays as it is today.
- Overriding `accent`, `danger` or `info` alone picks a readable text colour for it; an explicit `onAccent` wins.
- Roles become CSS variables (`--cyoda-wf-*`, internal) on the root of each surface: editor, viewer, dialogs, and the portalled tooltip and version menu. Components read `var(--cyoda-wf-x, <light value>)`.
- Arrow marker ids are per instance, so a light and a dark editor can share a page.
- Monaco needs hex and its theme is global to the page. The editor defines one theme per distinct palette and sets it when its own JSON editors mount or the theme changes. Plain light keeps `vs`. A theme set by the host in `jsonEditor.editorOptions` wins. Two editors with different themes on one page share the last JSON theme set.

## Changes that also affect the light theme (approved)

- Contrast: warning text `#B45309`, error text on tints `#B91C1C`, version badge `#475569`.
- A keyboard focus ring on states, and the `focus` colour on controls.
- An error or warning no longer hides the selection: the issue keeps the border, selection becomes a ring around it. States with an issue get a small icon, because colour alone cannot separate an error from a terminal state.

## Acceptance

Issue #106, plus: text at least 4.5:1 and meaningful graphics at least 3:1 in dark, measured in the browser smoke suite; text at least 4.5:1 in light on the same screens.
