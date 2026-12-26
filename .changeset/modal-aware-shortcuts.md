---
"@cyoda/workflow-react": patch
---

Suspend the canvas keyboard shortcuts while any modal dialog is open (#32).
Before, the editor checked a fixed list of its own dialogs, which missed the
processor editor: with one of its buttons focused, `Delete` or `Backspace`
removed the transition behind it, and `A` opened "Add State". The check now
looks for an open `aria-modal` dialog on the page, so it also covers the host's
own modals. An editor embedded inside a host modal keeps its shortcuts.
