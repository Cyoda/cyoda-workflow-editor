# `@cyoda/workflow-react`

Full workflow editor shell for Cyoda workflows, built on React Flow with
an Inspector panel, toolbar, and modals.

## Install

```sh
npm install @cyoda/workflow-core @cyoda/workflow-graph @cyoda/workflow-layout \
            @cyoda/workflow-viewer @cyoda/workflow-react \
            react react-dom reactflow
```

## Quick start

```tsx
import { parseImportPayload } from "@cyoda/workflow-core";
import { WorkflowEditor } from "@cyoda/workflow-react";
import "reactflow/dist/style.css";

const { document } = parseImportPayload(workflowJson);

export function App() {
  return (
    <WorkflowEditor
      document={document}
      mode="editor"
      onSave={(doc) => pushToBackend(doc)}
    />
  );
}
```

## Editing capabilities

- **States**: add (toolbar / `A` key), rename with collision guard, delete
  with cascade confirmation, set initial state, visual badges
  (Initial / Terminal / Unreachable).
- **Transitions**: drag-connect with auto-suggested name, rename with
  collision guard, retarget via inspector dropdown, move to a different
  source state (`moveTransitionSource`), toggle manual/disabled, reorder,
  delete.
- **Criteria**: compact inspector summary cards open a focused modal editor
  for `simple`, `group` (recursive), `function`, `lifecycle`, and `array`
  types; raw JSON escape hatch; draft editing where Apply commits one patch
  and Cancel discards local changes.
- **Processors**: compact transition summary rows for the documented
  `externalized` and `scheduled` processor types; modal-local draft editing
  where Apply commits one patch and Cancel discards local changes;
  externalized support for `SYNC`, `ASYNC_SAME_TX`, `ASYNC_NEW_TX`, and
  `COMMIT_BEFORE_DISPATCH` plus `startNewTxOnDispatch`; scheduled duration
  inputs for `delayMs` and `timeoutMs`; `calculationNodesTags` serialized as
  a comma-separated string; free-form string `context`; no arbitrary custom
  config keys.
- **Manual layout**: drag states to persist positions; Reset Layout /
  Auto Layout toolbar buttons; `L` / `Shift+L` keyboard shortcuts.
- **Comments**: add free-floating sticky notes via `+ Note` toolbar
  button; double-click to edit; drag to reposition; delete.
- **Undo / redo**: every edit creates one undo step including cascading
  operations via `PatchTransaction`; `Ctrl/Cmd+Z` / `Ctrl/Cmd+Shift+Z`.
- **Validation**: errors/warnings as toolbar pills; inline in inspector.
- **Save**: `Ctrl/Cmd+S`; blocked on validation errors.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `document` | `WorkflowEditorDocument` | required | From `parseImportPayload`. |
| `mode` | `"viewer" \| "inspect" \| "playground" \| "editor"` | `"editor"` | See [Modes](#modes). |
| `theme` | `"light" \| "dark" \| { base, colors }` | `"light"` | Colours. Live: see [Theme](#theme). |
| `stateOverlays` | `StateOverlays` | – | Labels and marks to show on states. Live: see [State overlays](#state-overlays). |
| `onSelectionChange` | `(selection: Selection) => void` | – | Fires on every selection by click or keyboard, and with `null` when cleared. See [Following the selection](#following-the-selection). |
| `messages` | `PartialMessages` | English | i18n overrides. |
| `layoutOptions` | `LayoutOptions` | – | ELK preset and orientation. |
| `chrome` | `ChromeOptions` | all true | Toggle toolbar / tabs / inspector / minimap / controls. |
| `localStorageKey` | `string \| null` | `"cyoda-editor-layout"` | localStorage key for editor metadata persistence (`layout`, `comments`, `edgeAnchors`, `viewports`). `null` disables. |
| `layoutMetadata` | `WorkflowUiMeta` | – | Host-controlled UI metadata (overrides localStorage). |
| `onLayoutMetadataChange` | `(meta: WorkflowUiMeta) => void` | – | Fires when editor-only metadata changes. |
| `onChange` | `(doc: WorkflowEditorDocument) => void` | – | Fires after every patch. |
| `onSave` | `(doc: WorkflowEditorDocument) => void` | – | Fires on Ctrl/Cmd+S. |
| `enableJsonEditor` | `boolean` | `false` | Enables the built-in Monaco-backed JSON editor surface. |
| `jsonEditorPlacement` | `"tab" \| "split"` | `"tab"` | Renders JSON as a tab or alongside the graph. |
| `jsonEditor` | `WorkflowJsonEditorConfig \| null` | `null` | Host-supplied Monaco runtime/config. Pass `monaco` here to enable editing. |
| `onJsonStatusChange` | `(status: JsonEditStatus) => void` | – | Reports JSON parse/schema/apply state for host UX. |
| `developerMode` | `boolean` | `false` | Show developer-oriented affordances (raw JSON tab in the inspector). Defaults to `false`. Opt in to restore the JSON tab for developer/admin surfaces. |

## Modes

`mode` is read once, when the editor mounts. To switch modes, remount the
editor (for example with a `key` that includes the mode).

| Mode | Workflow definition | Node positions and layout controls | Undo / redo / save |
|---|---|---|---|
| `"editor"` | editable | editable | on |
| `"playground"` | editable | editable | on |
| `"inspect"` | locked | editable | off |
| `"viewer"` | locked | locked | off |

- **`"inspect"`** is for read-only inspectors that still let the user arrange a
  large diagram. Nodes and transition labels can be dragged, and auto-arrange
  (toolbar and `L`), orientation and density work. Position changes are not
  undoable: they persist through `onLayoutMetadataChange` (and `onChange`,
  and `localStorageKey` when set). Connecting, re-anchoring, deleting,
  "Add State" (`A`) and save are off.
- In both `"inspect"` and `"viewer"`, clicking a state or transition opens the
  inspector with its inputs disabled, so the user can read descriptions,
  criteria and processors without changing them.
- `"playground"` currently behaves exactly like `"editor"`. It is not a
  read-only mode: use `"inspect"` or `"viewer"` for that.

## Theme

```tsx
<WorkflowEditor theme="dark" />

// Your own colours on top of a built-in theme:
<WorkflowEditor theme={{ base: "dark", colors: { accent: "#A78BFA", canvas: "#1E2A3A" } }} />
```

The theme can change after mount; layout, viewport and selection are kept.
`SaveConfirmModal` and `ConflictBanner` render outside the editor, so pass them
the same `theme`. `WorkflowViewer` takes it too.

Colours are `#RGB` or `#RRGGBB`; other values are ignored. Fills, tints,
dividers and the JSON editor's colours follow the ones you set.

| Colours | Used for |
|---|---|
| `canvas`, `surface`, `surfaceMuted` | Diagram background; panels and inputs; tab strip, toolbar and inspector |
| `border`, `text`, `textMuted` | Control outlines, text, secondary text and icons |
| `accent`, `onAccent` | Primary buttons and links, and the text on them (chosen by contrast if you only set `accent`) |
| `danger`, `warning`, `info` | Status |
| `marker`, `selection`, `focus` | Ring on a marked state, outline of selected states, keyboard focus ring |

Advanced, because these carry the diagram's meaning: `stateDefault`,
`stateInitial`, `stateTerminal`, `edgeAutomated`, `edgeManual`,
`edgeConditional`, `edgeProcessing`, `edgeTerminal`, `edgeLoop`, `edgeDisabled`.

The built-in themes meet WCAG AA for text. Check the contrast of your own
colours.

Monaco has one theme per page, so a light and a dark editor on the same page
share the JSON theme that was set last. To choose the JSON theme yourself, set
`jsonEditor.editorOptions.theme`.

## State overlays

`stateOverlays` shows runtime facts on the diagram without touching the workflow
definition. It is keyed by workflow name, then by state code, and works in every
mode.

```tsx
<WorkflowEditor
  document={document}
  mode="inspect"
  stateOverlays={{
    "pledge-lifecycle": {
      submitted: { label: "640", labelDescription: "640 entities" },
      pending_approval: { marked: true, markedLabel: "Current state" },
    },
  }}
/>
```

| Field | Notes |
|---|---|
| `label` | Short text on the node. Text wider than the node is cut off with an ellipsis. |
| `labelDescription` | Tooltip, and what a screen reader hears instead of the bare label. Defaults to `label`. |
| `marked` | Draws an outline and a pin icon on the node. |
| `markedLabel` | Tooltip and accessible text for the mark. Defaults to the `canvas.markedState` message ("Marked"). |

Unlike `document`, which only seeds the editor on mount, overlays are live: pass
a new object whenever the data changes. Updates keep node sizes, positions, zoom
and selection. Workflows and states that the document does not contain are
ignored.

## Following the selection

`onSelectionChange` reports what the user selected: a state, a transition, the
workflow, an item inside them (`processor`, `criterion`), or `null` when the
selection is cleared. Clicks and `Enter` / `Space` on a focused state or
transition report the same value. The inspector still opens as usual; pass
`chrome={{ inspector: false }}` if the host shows its own panel.

```tsx
onSelectionChange={(selection) => {
  if (selection?.kind === "state") showEntities(selection.workflow, selection.stateCode);
}}
```

It is not called on mount. Selecting the same item again reports it again. A
transition is identified by `transitionUuid`; look it up in
`document.meta.ids.transitions`.

## JSON editor

`WorkflowEditor` keeps the graph and JSON views pointed at the same canonical `WorkflowEditorDocument`.

- Graph edit -> JSON sync: visual edits update the Monaco model without recreating the editor instance.
- JSON edit -> graph sync: valid JSON emits a canonical `replaceSession` patch and updates the graph.
- Invalid JSON handling: invalid syntax or schema never mutates the canonical document; `onJsonStatusChange` reports `"invalid-json"` or `"invalid-schema"` and save stays blocked.
- Export cleanliness: `layout`, `comments`, `edgeAnchors`, and `viewports` stay in `doc.meta.workflowUi` and never appear in exported Cyoda workflow JSON.

### JSON types

- `JsonEditStatus`: status union emitted by `onJsonStatusChange`, including idle, invalid JSON/schema, and successful apply states.
- `WorkflowJsonEditorConfig`: host config for the embedded Monaco editor. Supply `monaco`, plus optional `modelUri`, `editorOptions`, and `debounceMs`.

### Minimal JSON-enabled usage

```tsx
import * as monaco from "monaco-editor";
import { parseImportPayload } from "@cyoda/workflow-core";
import {
  WorkflowEditor,
  type JsonEditStatus,
  type WorkflowJsonEditorConfig,
} from "@cyoda/workflow-react";
import "reactflow/dist/style.css";

const { document } = parseImportPayload(workflowJson);

const jsonEditor: WorkflowJsonEditorConfig = {
  monaco,
  debounceMs: 150,
  editorOptions: { glyphMargin: false },
};

export function App() {
  const handleJsonStatusChange = (status: JsonEditStatus) => {
    console.log(status.status);
  };

  return (
    <WorkflowEditor
      document={document}
      enableJsonEditor
      jsonEditorPlacement="split"
      jsonEditor={jsonEditor}
      onJsonStatusChange={handleJsonStatusChange}
    />
  );
}
```

## Keyboard shortcuts

| Key | Action |
|---|---|
| `Enter` / `Space` | Select the focused state or transition |
| `A` | Add state |
| `L` | Auto layout |
| `Shift+L` | Reset layout |
| `Ctrl/Cmd+Z` | Undo |
| `Ctrl/Cmd+Shift+Z` / `Ctrl+Y` | Redo |
| `Ctrl/Cmd+S` | Save |

## Exported symbols

```ts
import {
  WorkflowEditor,         // Main editor component
  useSaveFlow,            // Save-flow hook
  SaveConfirmModal,       // MERGE/REPLACE/ACTIVATE confirmation modal
  ConflictBanner,         // HTTP 409 conflict UI
  ConflictBannerProps,
  diffSummary,            // Terse server vs local diff string
  I18nContext,
  useMessages,
  mergeMessages,
  defaultMessages,
} from "@cyoda/workflow-react";
```

## Editor metadata: what stays out of exported JSON

Layout positions, comments, edge anchors, and viewport data live in
`doc.meta.workflowUi` and are **never** written to exported Cyoda workflow
JSON. `serializeImportPayload(doc)` always produces a clean, canonical
output regardless of what has been dragged or annotated.

## Runtime notes

- Browser-only (React 18, DOM required).
- Imports `reactflow/dist/style.css` — ensure your bundler handles CSS.
- `reactflow` must be installed as a peer dependency (`^11`).

## Documentation

See the [repository README](https://github.com/Cyoda/cyoda-workflow-editor#readme).

## License

Apache-2.0
