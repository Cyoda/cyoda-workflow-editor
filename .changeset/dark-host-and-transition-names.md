---
"@cyoda/workflow-react": patch
---

Keep text readable inside a dark host app, and give transitions a readable
accessible name.

- The editor, its dialogs, `ConflictBanner` and the version dropdown now set
  their own text colour and `color-scheme: light`. Before, inputs, tabs and
  several buttons took the host's text colour or its dark form-control defaults
  and showed white text on a white background.
- Screen readers now announce a transition as "Transition settle, from open to
  paid" instead of by its internal state ids. Translatable through the new
  message `canvas.transitionName`.
