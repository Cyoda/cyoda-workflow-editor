# @cyoda/workflow-viewer

## 0.7.0

### Minor Changes

- 83933b7: Hovering a state now shows a tooltip with its `displayName` and `description`
  annotations, as transitions already do. It works in `WorkflowEditor`, in every
  mode, and in `WorkflowViewer` when it is given a `document`. A state without
  either annotation has no tooltip. New `workflow-viewer` exports: `StateTooltip`
  and `hasStateTooltip`.

## 0.6.0

### Minor Changes

- b02d2fa: Dark theme, and host colours (#106).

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

## 0.5.0

### Minor Changes

- 9ee2ef1: Support cyoda-go 0.9.0 (workflow schema 1.5); drop cyoda-go 0.8.x.

  - **New `"0.9"` dialect; `"0.8"` is removed.** `SUPPORTED_CYODA_VERSIONS` and
    `LATEST_CYODA_VERSION` are `"0.9"`. cyoda-go 0.9.0 refuses the 0.8.x wire
    format, so the two cannot share a dialect. `getDialect("0.8")` throws a
    removal message. Files and exports written for 0.8.x still open under
    `"0.9"` and re-save in the 0.9.0 shape. Hosts must switch their configured
    version from `"0.8"` to `"0.9"`.
  - **`startNewTxOnDispatch` moves from a processor's `config` onto the
    processor**, beside `executionMode`, where 0.9.0 reads it (it refuses it
    inside `config`). The legacy position is migrated on parse.
  - Schema tag `1.5`: new workflows are stamped `1.5`, and `1.1`–`1.5` are
    accepted. New fields: processor `config.idempotent` and
    `schedule.function.retryPolicy`. Function conditions may sit inside
    `AND`/`OR`/`NOT` groups, so `function-criterion-in-group` is removed.
    `workflow-schema-version-below-features` knows the three 1.5 features.
  - `ArrayCriterion.operation` is now required (0.9.0 applies it at every
    position). A clause without one is given `EQUALS`, the comparison 0.8.x
    used, with an `array-criterion-operator-defaulted` warning.
  - The `operator` spelling of a leaf condition's operator is now read; the
    0.9.0 export echoes it.
  - Array criterion entries may be `[low, high]` pairs under `BETWEEN` /
    `BETWEEN_INCLUSIVE` (`ArrayCriterionValue` widens; new `ArrayCriterionScalar`
    export). A pair under any other operator is `operand-not-scalar`; a
    malformed pair is `simple-between-shape`.
  - Undeclared criterion members (which 0.9.0 refuses and Zod used to drop
    silently) are now reported on import as a `criterion-keys-dropped` warning,
    and blocked in the criterion JSON editor. New `findUnknownCriterionMembers`
    export.
  - New errors mirroring 0.9.0's import checks: `schedule-delay-with-function`,
    `response-timeout-negative`, `operand-missing`, `operand-not-scalar`,
    `array-no-position`, `array-path-inner-wildcard`, `precheck-function` and
    `criterion-entry-limit`.
  - Extended rules: `unknown-retry-policy` now also checks criterion functions
    and `schedule.function`. `simple-between-shape` requires two non-null scalar
    bounds and now applies to lifecycle criteria too.
  - Rules promoted to errors: `schedule-timeout-negative`,
    `processor-type-internalized` and `processor-type-non-canonical`.
  - New warning `response-timeout-above-default-max`: the server's upper bound
    is a per-deployment setting, so exceeding the default of 60000 ms is only a
    warning.
  - workflow-react: the processor editor writes `startNewTxOnDispatch` on the
    processor, adds an _Idempotent_ field and refuses a negative response
    timeout. The schedule-function editor gains _Retry policy_. The criterion
    JSON editor blocks the new criterion errors.
  - workflow-viewer / workflow-react tooltips read `startNewTxOnDispatch` from
    the processor.
  - Pre-1.0 `minor` per the 0.x convention (canonical-model change).

### Patch Changes

- 637f1d3: Fix a crash (blank screen) when dragging the graph: a mouse move's state update
  read the drag-start ref lazily, so when the button was released before React
  rendered the queued update — e.g. the click that ends a drag also selects a
  state — it threw `dragStart.current is null` and unmounted the viewer.
- Updated dependencies [9ee2ef1]
- Updated dependencies [2fd12af]
  - @cyoda/workflow-core@0.8.0
  - @cyoda/workflow-graph@0.4.3
  - @cyoda/workflow-layout@0.1.8

## 0.4.3

### Patch Changes

- Updated dependencies [9432de3]
  - @cyoda/workflow-core@0.7.1
  - @cyoda/workflow-graph@0.4.2
  - @cyoda/workflow-layout@0.1.7

## 0.4.2

### Patch Changes

- 347c467: Support cyoda-go 0.8.4 (workflow schema 1.4).

  - Workflows exported from a 0.8.4 server (tagged `1.4`) no longer open with a
    blocking `workflow-schema-version-malformed` error; the accepted range is now
    `1.1`–`1.4` and new workflows are stamped `1.4`.
  - **Fix:** array criteria are now written as `values`, the only key cyoda-go
    reads. They were written as `value`, which cyoda-go ignores, so every array
    guard saved by the editor matched every entity. Files using `value` still
    load, raise an `array-criterion-legacy-value` warning, and are fixed on save.
    The workflow and criterion JSON editors (Monaco schemas and the inspector)
    show and validate `values` too.
  - `parseExportPayload` now surfaces dialect load notices as issues, as
    `parseImportPayload` already did.
  - Array criteria: `operation` is optional (cyoda-go ignores it) and entries may
    be strings, numbers, booleans or `null` (skip that index). The path must end
    in `[*]` (new error `array-path-not-wildcard`); object entries are an error
    (`array-non-scalar-value`, replacing `array-non-string-value`).
  - Lifecycle criteria accept `lastUpdateTime`, `transitionForLatestSave`,
    `transactionId` and `id`, which previously failed to parse. New warnings
    `lifecycle-temporal-operator` and `lifecycle-temporal-operand` cover
    `creationDate` / `lastUpdateTime`.
  - New error `workflow-schema-version-below-features`: a workflow's schema tag
    must be at least the version that introduced each feature it uses (1.2
    processor `annotations` / `criterionAnnotations`, 1.3 `schedule.function`,
    1.4 `NOT`), with a fix that raises the tag.
  - `NOT` groups are supported by cyoda-go: `unsupported-group-operator` is
    removed, and `not-with-multiple-conditions` is now an error (exactly one
    condition is required). `SUPPORTED_GROUP_OPERATORS` includes `"NOT"`.
  - The criterion `jsonPath` check now matches cyoda-go 0.8.4 exactly: bare `$` and
    indices above int32 are rejected, and segments may start with a digit or `-`.
  - New `like-pattern-invalid` error (a `LIKE` operand ending in an unpaired
    `\`), `matches-pattern-invalid` warning (probable non-RE2 pattern), and
    `function-criterion-in-group` warning.
  - Pre-1.0 `minor` per the 0.x convention: `ArrayCriterion` and
    `LifecycleCriterion` widen (canonical-model change).

- Updated dependencies [347c467]
  - @cyoda/workflow-core@0.7.0
  - @cyoda/workflow-graph@0.4.1
  - @cyoda/workflow-layout@0.1.6

## 0.4.1

### Patch Changes

- e0736d8: Support cyoda-go 0.8.3 (workflow schema 1.3).

  - `transitions[].schedule.function` — per-entity scheduled-transition timing
  - `allowCycles` on the import payload, with a matching cycle-detection warning
  - Strict `version`-tag validation; new workflows are stamped `1.3` (the editor
    previously emitted `1.0`, which 0.8.3 rejects outright)
  - **Breaking:** the `"0.7"` dialect is removed. Upgrade configs to `"0.8"`.
  - **Breaking:** `startNewTxOnDispatch` moves into `config`, matching the wire
    format. It was emitted at processor level, which 0.8.3 rejects with a 400.
  - **Breaking:** processor `type` is a preserved string rather than the literal
    `"externalized"`, because cyoda-go round-trips it verbatim.
  - **Breaking (`@cyoda/workflow-core`):** `CyodaDialect.schemaVersionTag` is now
    a **required** field. Any host-registered dialect must declare which
    in-document `version` tag it stamps on new workflows (`"1.3"` for the shipped
    `"0.8"` dialect); there is no default. Add the field to your dialect object.
  - **Breaking (`@cyoda/workflow-graph`):** `TransitionSummary.execution` is
    replaced by `commitBeforeDispatch?: boolean`. The three-way execution badge
    hint conveyed nothing a renderer acted on; the one operationally significant
    mode — COMMIT_BEFORE_DISPATCH, where Cyoda commits the entity before calling
    the processor — is now a plain flag. `summarizeExecution` and the
    `ExecutionSummary` type are no longer exported. Renderers reading
    `summary.execution` must switch to `summary.commitBeforeDispatch`.
  - Fixes five round-trip defects that silently dropped, invented, or
    over-constrained processor config data.

- Updated dependencies [e0736d8]
  - @cyoda/workflow-core@0.6.0
  - @cyoda/workflow-graph@0.4.0
  - @cyoda/workflow-layout@0.1.5

## 0.4.0

### Minor Changes

- bfd2c5a: Support cyoda-go 0.8.2 processor & criterion annotations, and surface them in the transition tooltip.

  - **`@cyoda/workflow-core`**: add `annotations` to processors and `criterionAnnotations`
    (sibling to `criterion`) on workflows and transitions; the 0.8 dialect emits them
    (`omitempty`, so workflows that don't use them serialise byte-identically), extended
    in place — `LATEST_CYODA_VERSION` stays `"0.8"`. `setAnnotations` gains
    `workflowCriterion`/`transitionCriterion` targets; `annotations-too-large` covers the
    new placements.
  - **`@cyoda/workflow-viewer` / `@cyoda/workflow-react`**: the transition hover tooltip
    shows the well-known `displayName`/`description` annotation keys for the transition,
    its criterion, and each processor; the raw-JSON annotations editor is available for
    processor annotations (modal) and criterion annotations.

- 276bf9e: Collapse state coloring to three roles: INITIAL, TERMINAL, and STATE.

  The viewer previously derived two extra heuristic categories — `PROCESSING_STATE`
  (any outgoing transition carries a processor) and `MANUAL_REVIEW` (every inbound
  transition is manual) — and rendered them as distinct blue and purple nodes with
  "PROCESSING"/"MANUAL REVIEW" header labels. Those heuristics were semantically
  misleading in many workflow shapes, so they are removed. Every non-initial,
  non-terminal state now renders in a single blue, and ordinary intermediate states
  no longer show a category header row at all (the "STATE" label added nothing the
  node shape didn't already convey). INITIAL (green) and TERMINAL (red) are
  unchanged. Transition/edge coloring is untouched.

  - **`@cyoda/workflow-graph`**: **Breaking:** remove the `category` field from
    `StateNode` and the `computeCategory` export. Consumers that read
    `node.category` should drop it; the visual distinction it fed no longer exists.
  - **`@cyoda/workflow-viewer`**: **Breaking:** remove `manualReview` and
    `processing` from the `NodePalette` theme tokens; the `node.default` palette is
    now blue (was teal). `roleCategoryLabel` returns `""` for ordinary states, and
    the renderers omit the header row when the label is empty.
  - **`@cyoda/workflow-react`**: **Breaking:** remove the `help.stateProcessing`
    and `help.stateManualReview` i18n message keys; the Help legend no longer lists
    those two swatches.

  **Downstream:** audit `cyoda-dev-console` for any use of `StateNode.category`,
  the `manualReview`/`processing` `NodePalette` tokens, or the `stateProcessing`/
  `stateManualReview` i18n keys before adopting these versions — all now fail to
  typecheck. The Cyoda Launchpad `CyodaWorkflowDiagram` renderer needs a matching
  palette update (intermediate states changed from teal to blue) to stay visually
  identical.

### Patch Changes

- Updated dependencies [c67b91b]
- Updated dependencies [bfd2c5a]
- Updated dependencies [276bf9e]
- Updated dependencies [946e7ee]
- Updated dependencies [532a305]
  - @cyoda/workflow-layout@0.1.4
  - @cyoda/workflow-core@0.5.0
  - @cyoda/workflow-graph@0.3.0

## 0.3.1

### Patch Changes

- Updated dependencies [0b2694c]
- Updated dependencies [0b2694c]
  - @cyoda/workflow-core@0.4.0
  - @cyoda/workflow-graph@0.2.2
  - @cyoda/workflow-layout@0.1.3

## 0.3.0

### Minor Changes

- 944e62a: Dependency baseline: React 19, zod 4, and Monaco 0.55 support.

  The toolchain and runtime dependencies were brought to a current, pinned
  baseline. The consumer-facing changes are:

  - **React 19 support.** `react`/`react-dom` peer ranges widened to
    `^18.3.1 || ^19.0.0` in `@cyoda/workflow-react`, `@cyoda/workflow-viewer`, and
    `@cyoda/workflow-monaco` — React 18 consumers are unaffected; React 19 is now
    supported.
  - **zod 4.** `@cyoda/workflow-core` and `@cyoda/workflow-monaco` now build on
    zod 4. Consumers that import the exported zod schemas (e.g. `CriterionSchema`,
    `ImportPayloadSchema`) must be on zod 4. JSON-schema generation switched to
    zod 4's native `z.toJSONSchema`.
  - **Monaco 0.55.** `@cyoda/workflow-monaco`'s `monaco-editor` peer is now
    `>=0.45 <0.56`.

  Internal build/test tooling (Vite 8, Vitest 4, ESLint 10, TypeScript 6, etc.)
  was also updated; those are dev-only and do not affect the published packages'
  runtime.

  (Pre-1.0 `minor` per the 0.x convention — the project is intentionally staying
  in 0.x.)

### Patch Changes

- Updated dependencies [944e62a]
- Updated dependencies [944e62a]
- Updated dependencies [58f2e77]
  - @cyoda/workflow-core@0.3.0
  - @cyoda/workflow-graph@0.2.1
  - @cyoda/workflow-layout@0.1.2

## 0.2.0

### Minor Changes

- 5893bf7: Add first-pass product surface/layout APIs, workflow viewer hover inspection helpers, and editor toolbar slots for host-owned controls.

### Patch Changes

- a037ea0: Full workflow editor MVP

  **workflow-core** (`minor` — additive public API)
  - New patch ops: `moveTransitionSource`, `setNodePosition`, `removeNodePosition`, `resetLayout`, `addComment`, `updateComment`, `removeComment`.
  - `PatchTransaction` type and `applyTransaction` / `invertTransaction` helpers for multi-patch atomic undo.
  - `PatchConflictError` thrown by `renameState` and `moveTransitionSource` on name collision.
  - `CommentMeta` interface added to `WorkflowUiMeta`; `comments` field on `WorkflowUiMeta`.
  - Exact inverses for `renameState`, `removeTransition`, `reorderTransition`, `removeProcessor`, `reorderProcessor`, `moveTransitionSource`, and all UI-only metadata ops.
  - `cleanupWorkflowUi` runs after `replaceSession` to remove stale layout entries and detach stale comment references.
  - All UI-only patches excluded from `serializeImportPayload` output — exported Cyoda workflow JSON remains deterministic and clean.

  **workflow-react** (`minor` — substantial new capabilities)
  - **State editing**: Add State toolbar button and `A` shortcut; collision-free default names; `AddStateModal` with validation; improved `StateForm` (rename collision guard, Initial/Terminal/Unreachable badges, incoming count, Set Initial State button, inline issues).
  - **Transition editing**: drag-connect suggests default name; rename collision guard; target state dropdown; move source state dropdown (`moveTransitionSource`); criterion summary; inline issues.
  - **Criteria editor**: `CriterionSection` and `CriterionForm` with structured editors for all five criterion types (`simple`, `group`, `function`, `lifecycle`, `array`); recursive group condition editing; raw JSON escape hatch; draft editing.
  - **Processor editor**: full field coverage for `externalized` and `scheduled` processors; type switcher; all config fields.
  - **Manual layout**: `onNodeDragStop` persists positions via `setNodePosition`; pinned positions merged into ELK layout; localStorage persistence for full editor metadata (`layout`, `comments`, `edgeAnchors`, `viewports`); Reset Layout / Auto Layout toolbar buttons; `L` / `Shift+L` keyboard shortcuts; `layoutMetadata` / `onLayoutMetadataChange` / `localStorageKey` props.
  - **Canvas comments**: `+ Note` toolbar button; sticky-note `CommentNode`; double-click edit; drag to reposition; delete; localStorage persistence.
  - **Undo/redo**: `dispatchTransaction` for atomic multi-patch undo; exact `removeTransition` inverse after drag-connect; `UndoEntry` upgraded to `patches[]` / `inverses[]` arrays.
  - **Store**: `dispatchTransaction` action on `EditorActions`; exact `addTransition` / `addProcessor` inverses by UUID diff.
  - **JSON editor**: Monaco instance lifecycle is stable across graph and JSON patches; invalid JSON remains isolated from the canonical document while graph-to-JSON and JSON-to-graph sync stay live.

  **workflow-graph** (`patch` — no API change; `moveState` clarification in docs)

  **workflow-layout** (`patch` — no API change)

  **workflow-viewer** (`patch` — prefer-const fix in `layout.ts`)

  **workflow-monaco** (`patch` — no API change; documented supported Monaco peer range `>=0.45 <0.53`)

- Updated dependencies [5893bf7]
- Updated dependencies [a037ea0]
  - @cyoda/workflow-graph@0.2.0
  - @cyoda/workflow-core@0.2.0

## 0.1.0

### Minor Changes

- f4e1286: First public release of the Cyoda Workflow Editor package set.

### Patch Changes

- Updated dependencies [f4e1286]
  - @cyoda/workflow-core@0.1.0
  - @cyoda/workflow-graph@0.1.0
