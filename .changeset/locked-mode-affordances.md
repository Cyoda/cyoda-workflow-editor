---
"@cyoda/workflow-react": patch
---

In the locked modes (`inspect` and `viewer`), nothing looks editable any more.

- The inspector no longer shows buttons that only edit: delete, move, add,
  duplicate and format. Before, they were disabled but looked clickable.
- Locked text fields in the inspector now look locked.
- The help dialog lists only the shortcuts and tips that work in the current
  mode, and Save only when the host passes `onSave`. New message:
  `help.tipSelectReadOnly`.
- In every mode, disabled Save, Revert and "Move up" buttons now look disabled.
