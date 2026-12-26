import type { ValidationIssue } from "@cyoda/workflow-core";
import type { ReactNode } from "react";
import { useMessages } from "../i18n/context.js";
import type { DerivedState } from "../state/derive.js";
import { colors, severityTone, disabledBtnStyle } from "../style/tokens.js";

export type IssueSeverity = ValidationIssue["severity"];

export interface ToolbarProps {
  derived: DerivedState;
  readOnly: boolean;
  saveDisabled?: boolean;
  showSaveButton?: boolean;
  /** Severity whose issues drawer is currently open, if any. */
  openIssueSeverity?: IssueSeverity | null;
  onSave?: () => void;
  onIssueBadgeClick?: (severity: IssueSeverity) => void;
  toolbarStart?: ReactNode;
  toolbarCenter?: ReactNode;
  toolbarEnd?: ReactNode;
  /** Current value of `doc.session.allowCycles`. */
  allowCycles?: boolean;
  /** Bound to `doc.session.allowCycles`; omit to hide the toggle entirely. */
  onAllowCyclesChange?: (value: boolean) => void;
}

export function Toolbar({
  derived,
  readOnly,
  saveDisabled = false,
  showSaveButton = true,
  openIssueSeverity = null,
  onSave,
  onIssueBadgeClick,
  toolbarStart,
  toolbarCenter,
  toolbarEnd,
  allowCycles = false,
  onAllowCyclesChange,
}: ToolbarProps) {
  const messages = useMessages();
  return (
    <footer
      style={{
        padding: "0 12px",
        borderTop: `1px solid ${colors.divider}`,
        display: "flex",
        alignItems: "center",
        gap: 8,
        background: colors.surfaceMuted,
        height: 28,
        flexShrink: 0,
      }}
      data-testid="toolbar"
    >
      {toolbarStart && <div style={slotStyle} data-testid="toolbar-start">{toolbarStart}</div>}
      {toolbarCenter && <div style={{ ...slotStyle, flex: 1, justifyContent: "center" }} data-testid="toolbar-center">{toolbarCenter}</div>}
      {!toolbarCenter && <div style={{ flex: 1 }} />}
      <span role="status" aria-live="polite" style={{ display: "inline-flex", gap: 6 }}>
        <ValidationPill
          severity="error"
          count={derived.errorCount}
          label={messages.toolbar.errors}
          openLabel={messages.issues.openErrors}
          isOpen={openIssueSeverity === "error"}
          onClick={onIssueBadgeClick}
          testId="toolbar-errors"
        />
        <ValidationPill
          severity="warning"
          count={derived.warningCount}
          label={messages.toolbar.warnings}
          openLabel={messages.issues.openWarnings}
          isOpen={openIssueSeverity === "warning"}
          onClick={onIssueBadgeClick}
          testId="toolbar-warnings"
        />
        <ValidationPill
          severity="info"
          count={derived.infoCount}
          label={messages.toolbar.infos}
          openLabel={messages.issues.openInfos}
          isOpen={openIssueSeverity === "info"}
          onClick={onIssueBadgeClick}
          testId="toolbar-infos"
        />
      </span>
      {onAllowCyclesChange && (
        <label
          title={messages.toolbar.allowCyclesTitle}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            fontSize: 11,
            color: colors.textMuted,
            cursor: readOnly ? "default" : "pointer",
            userSelect: "none",
          }}
        >
          <input
            type="checkbox"
            data-testid="toolbar-allow-cycles"
            checked={allowCycles}
            disabled={readOnly}
            onChange={(e) => onAllowCyclesChange(e.target.checked)}
          />
          {messages.toolbar.allowCycles}
        </label>
      )}
      {onSave && showSaveButton && (
        <button
          type="button"
          onClick={onSave}
          disabled={readOnly || saveDisabled}
          style={{ ...btnStyle, background: colors.save, color: colors.onSave, borderColor: colors.save, ...disabledBtnStyle(readOnly || saveDisabled) }}
          data-testid="toolbar-save"
        >
          {messages.toolbar.save}
        </button>
      )}
      {toolbarEnd && <div style={slotStyle} data-testid="toolbar-end">{toolbarEnd}</div>}
    </footer>
  );
}

const SEVERITY_ICON: Record<IssueSeverity, string> = {
  error: "✕",
  warning: "⚠",
  info: "·",
};

function ValidationPill({
  severity,
  count,
  label,
  openLabel,
  isOpen,
  onClick,
  testId,
}: {
  severity: IssueSeverity;
  count: number;
  label: string;
  openLabel: string;
  isOpen: boolean;
  onClick?: (severity: IssueSeverity) => void;
  testId: string;
}) {
  const tone = severityTone(severity);
  const interactive = count > 0 && !!onClick;
  const hasIssues = count > 0;
  return (
    <button
      type="button"
      onClick={interactive ? () => onClick!(severity) : undefined}
      disabled={!interactive}
      aria-haspopup={interactive ? "dialog" : undefined}
      aria-expanded={interactive ? isOpen : undefined}
      aria-label={`${count} ${label}${interactive ? ` — ${openLabel}` : ""}`}
      data-testid={testId}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 3,
        padding: "0 4px",
        background: "none",
        border: "none",
        borderRadius: 3,
        fontSize: 11,
        fontWeight: hasIssues ? 500 : 400,
        color: hasIssues ? tone.fg : colors.textDisabled,
        cursor: interactive ? "pointer" : "default",
        outline: isOpen ? `2px solid ${tone.fg}` : "none",
        outlineOffset: 1,
        height: 20,
      }}
    >
      <span style={{ fontSize: severity === "info" ? 14 : 10, lineHeight: 1 }}>{SEVERITY_ICON[severity]}</span>
      {count}
    </button>
  );
}

const btnStyle = {
  minHeight: 32,
  padding: "0 12px",
  background: colors.surface,
  border: `1px solid ${colors.border}`,
  borderRadius: 3,
  fontSize: 13,
  fontWeight: 500,
  cursor: "pointer",
};

const slotStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  minWidth: 0,
};
