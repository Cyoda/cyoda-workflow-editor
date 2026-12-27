---
"@cyoda/workflow-react": minor
"@cyoda/workflow-viewer": minor
---

Hovering a state now shows a tooltip with its `displayName` and `description`
annotations, as transitions already do. It works in `WorkflowEditor`, in every
mode, and in `WorkflowViewer` when it is given a `document`. A state without
either annotation has no tooltip. New `workflow-viewer` exports: `StateTooltip`
and `hasStateTooltip`.
