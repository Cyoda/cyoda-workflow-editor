import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { Annotations } from "@cyoda/workflow-core";
import { shadowColor, themeVars } from "../theme/theme.js";
import { typography } from "../theme/tokens.js";
import { AnnotationLines, readAnnotationText } from "./TransitionTooltip.js";

/** Whether a state has a name or description worth a tooltip. */
export function hasStateTooltip(annotations: Annotations | undefined): boolean {
  return Boolean(
    readAnnotationText(annotations, "displayName") ?? readAnnotationText(annotations, "description"),
  );
}

/** A state's display name and description, next to the pointer. Shared with the editor. */
export function StateTooltip({
  stateCode,
  annotations,
  x,
  y,
  themeStyle,
}: {
  stateCode: string;
  annotations: Annotations | undefined;
  x: number;
  y: number;
  /** The themed root's style: a portal is outside the root. */
  themeStyle?: CSSProperties;
}) {
  if (!hasStateTooltip(annotations)) return null;
  return createPortal(
    <div
      role="tooltip"
      data-testid="state-tooltip"
      style={{
        ...themeStyle,
        position: "fixed",
        left: x + 14,
        top: y + 14,
        // Above a fullscreen editor.
        zIndex: 9999,
        background: themeVars.raised,
        border: `1px solid ${themeVars.divider}`,
        borderRadius: 6,
        boxShadow: `0 4px 12px ${shadowColor(0.12)}`,
        padding: "10px 12px",
        maxWidth: 360,
        overflowWrap: "break-word",
        fontFamily: typography.fontFamily,
        fontSize: 12,
        color: themeVars.text,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: typography.monoFamily,
          fontWeight: 700,
          fontSize: 11,
          marginBottom: 6,
          color: themeVars.textTertiary,
        }}
      >
        {stateCode}
      </div>
      <AnnotationLines annotations={annotations} />
    </div>,
    document.body,
  );
}
