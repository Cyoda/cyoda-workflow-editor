import { shadowColor } from "@cyoda/workflow-viewer/theme";
import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import type {
  ValidationFix,
  ValidationIssue,
  WorkflowEditorDocument,
} from "@cyoda/workflow-core";
import { useMessages } from "../i18n/context.js";
import type { Selection } from "../state/types.js";
import { colors, radii, severityTone } from "../style/tokens.js";

export type IssueSeverity = ValidationIssue["severity"];

const actionButtonStyle: CSSProperties = {
  padding: "2px 8px",
  background: colors.raised,
  border: `1px solid ${colors.border}`,
  borderRadius: radii.sm,
  fontSize: 11,
  cursor: "pointer",
  color: colors.text,
};

export interface IssuesDrawerProps {
  open: boolean;
  severity: IssueSeverity;
  issues: ValidationIssue[];
  document: WorkflowEditorDocument;
  onClose: () => void;
  onJumpTo: (selection: Selection) => void;
  /**
   * Invoked when the user activates an issue's offered remediation. Omitted in
   * read-only surfaces (the viewer), where no fix action is rendered.
   */
  onApplyFix?: (fix: ValidationFix) => void;
}

interface ResolvedTarget {
  selection: Selection;
  kind: "workflow" | "state" | "transition" | "processor";
  label: string;
}

function resolveTarget(
  doc: WorkflowEditorDocument,
  targetId: string | undefined,
): ResolvedTarget | null {
  if (!targetId) return null;
  const ids = doc.meta.ids;
  const statePtr = ids.states[targetId];
  if (statePtr) {
    return {
      selection: {
        kind: "state",
        workflow: statePtr.workflow,
        stateCode: statePtr.state,
        nodeId: targetId,
      },
      kind: "state",
      label: `${statePtr.workflow} › ${statePtr.state}`,
    };
  }
  const transitionPtr = ids.transitions[targetId];
  if (transitionPtr) {
    return {
      selection: { kind: "transition", transitionUuid: targetId },
      kind: "transition",
      label: `${transitionPtr.workflow} › ${transitionPtr.state}`,
    };
  }
  const processorPtr = ids.processors[targetId];
  if (processorPtr) {
    return {
      selection: { kind: "processor", processorUuid: targetId },
      kind: "processor",
      label: `${processorPtr.workflow} › ${processorPtr.state} (processor)`,
    };
  }
  for (const [name, uuid] of Object.entries(ids.workflows)) {
    if (uuid === targetId) {
      return {
        selection: { kind: "workflow", workflow: name },
        kind: "workflow",
        label: name,
      };
    }
  }
  return null;
}

export function IssuesDrawer({
  open,
  severity,
  issues,
  document: doc,
  onClose,
  onJumpTo,
  onApplyFix,
}: IssuesDrawerProps) {
  const messages = useMessages();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    }
    function onClick(e: MouseEvent) {
      const node = ref.current;
      if (!node) return;
      if (e.target instanceof Node && !node.contains(e.target)) {
        const target = e.target as HTMLElement;
        if (target.closest("[data-testid^=toolbar-]")) return;
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [open, onClose]);

  const filtered = useMemo(
    () => issues.filter((i) => i.severity === severity),
    [issues, severity],
  );
  const title = useMemo(() => {
    if (severity === "error") return messages.issues.errors;
    if (severity === "warning") return messages.issues.warnings;
    return messages.issues.infos;
  }, [severity, messages]);
  const tone = severityTone(severity);

  if (!open) return null;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={title}
      data-testid="issues-drawer"
      data-severity={severity}
      style={{
        position: "absolute",
        bottom: 32,
        right: 12,
        zIndex: 30,
        width: 360,
        maxHeight: 420,
        overflowY: "auto",
        background: colors.raised,
        border: `1px solid ${colors.border}`,
        borderRadius: radii.md,
        boxShadow: `0 4px 16px ${shadowColor(0.16)}`,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          padding: "10px 12px",
          borderBottom: `1px solid ${colors.divider}`,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 10,
            height: 10,
            borderRadius: 999,
            background: tone.fg,
          }}
          aria-hidden
        />
        <strong style={{ flex: 1, fontSize: 13, color: colors.text }}>
          {title} · {filtered.length}
        </strong>
        <button
          type="button"
          onClick={onClose}
          aria-label={messages.issues.close}
          data-testid="issues-drawer-close"
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            fontSize: 16,
            color: colors.textSecondary,
            padding: 0,
            width: 24,
            height: 24,
          }}
        >
          ×
        </button>
      </header>
      {filtered.length === 0 ? (
        <p
          style={{ padding: 12, color: colors.textTertiary, fontSize: 12, margin: 0 }}
          data-testid="issues-drawer-empty"
        >
          {messages.issues.none}
        </p>
      ) : (
        <ul
          style={{
            listStyle: "none",
            margin: 0,
            padding: 8,
            display: "flex",
            flexDirection: "column",
            gap: 6,
          }}
        >
          {filtered.map((issue, idx) => {
            const target = resolveTarget(doc, issue.targetId);
            // An issue may carry a remediation (`ValidationFix`). Rendering it
            // here is what makes the offered-fix contract real — spec §4 chose
            // "warn and offer a fix" over both blocking and silent rewriting,
            // and a fix nobody can invoke is just the warning-only option.
            const fix = onApplyFix ? issue.fix : undefined;
            const targetLabel = target
              ? target.kind === "transition"
                ? `${messages.issues.relatedTransition}: ${target.label}`
                : target.kind === "state"
                  ? `${messages.issues.relatedState}: ${target.label}`
                  : target.label
              : null;
            return (
              <li
                key={`${issue.code}-${idx}`}
                style={{
                  border: `1px solid ${colors.divider}`,
                  borderRadius: radii.sm,
                  padding: 8,
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  background: tone.bg,
                }}
                data-testid={`issues-drawer-item-${idx}`}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: tone.fg }}>
                  {issue.code}
                </div>
                <div style={{ fontSize: 12, color: colors.text }}>
                  {issue.message}
                </div>
                {targetLabel && (
                  <div style={{ fontSize: 11, color: colors.textSecondary }}>
                    {targetLabel}
                  </div>
                )}
                {(target || fix) && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                    {target && (
                      <button
                        type="button"
                        onClick={() => {
                          onJumpTo(target.selection);
                          onClose();
                        }}
                        data-testid={`issues-drawer-jump-${idx}`}
                        style={actionButtonStyle}
                      >
                        {messages.issues.jumpTo}
                      </button>
                    )}
                    {fix && (
                      <button
                        type="button"
                        // Deliberately leaves the drawer open: the issue list
                        // re-derives from the patched document, so the user
                        // sees the issue they just fixed disappear.
                        onClick={() => onApplyFix?.(fix)}
                        data-testid={`issues-drawer-fix-${idx}`}
                        style={{ ...actionButtonStyle, fontWeight: 600, borderColor: tone.fg }}
                      >
                        {fix.label}
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
