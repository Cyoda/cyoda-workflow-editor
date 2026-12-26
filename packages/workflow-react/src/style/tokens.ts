import type { CSSProperties } from "react";
import type { ValidationIssue } from "@cyoda/workflow-core";
import { themeVars } from "@cyoda/workflow-viewer/theme";

/** Theme-aware: every value is a CSS variable with a light fallback. */
export const colors = themeVars;

export const radii = { sm: 4, md: 6, lg: 8, pill: 999 };

export const fonts = {
  sans: "'Inter', system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, monospace",
};

export const btnStyle: CSSProperties = {
  padding: "4px 10px",
  background: colors.surface,
  border: `1px solid ${colors.border}`,
  borderRadius: radii.sm,
  fontSize: 13,
  cursor: "pointer",
  color: colors.text,
};

/** Spread last on a button that can be disabled: inline styles hide the browser's own look. */
export const disabledBtnStyle = (disabled: boolean): CSSProperties | null =>
  disabled ? { opacity: 0.5, cursor: "not-allowed" } : null;

/** Spread last on a text input: readable, but clearly not a field to type in. */
export const lockedInputStyle = (disabled: boolean | undefined): CSSProperties | null =>
  disabled ? { background: colors.surfaceMuted, color: colors.textTertiary } : null;

export const primaryBtnStyle: CSSProperties = {
  ...btnStyle,
  background: colors.accent,
  color: colors.onAccent,
  borderColor: colors.accent,
};

export const destructiveBtnStyle: CSSProperties = {
  ...btnStyle,
  background: colors.dangerBg,
  color: colors.dangerText,
  borderColor: colors.dangerBorder,
};

export const ghostBtnStyle: CSSProperties = {
  ...btnStyle,
  background: "transparent",
  borderColor: colors.divider,
};

type Severity = ValidationIssue["severity"];

export function severityBadgeStyle(severity: Severity): CSSProperties {
  const tone = severityTone(severity);
  return {
    padding: "3px 8px",
    background: tone.bg,
    border: `1px solid ${tone.border}`,
    color: tone.fg,
    borderRadius: radii.pill,
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
  };
}

export function severityTone(severity: Severity): { bg: string; border: string; fg: string } {
  if (severity === "error") {
    return { bg: colors.dangerBg, border: colors.dangerBorder, fg: colors.dangerText };
  }
  if (severity === "warning") {
    return { bg: colors.warningBg, border: colors.warningBorder, fg: colors.warningText };
  }
  return { bg: colors.infoBg, border: colors.infoBorder, fg: colors.info };
}

export const metaChipStyle: CSSProperties = {
  padding: "2px 6px",
  background: colors.hover,
  border: `1px solid ${colors.divider}`,
  color: colors.textSecondary,
  borderRadius: radii.sm,
  fontSize: 11,
  fontWeight: 500,
};
