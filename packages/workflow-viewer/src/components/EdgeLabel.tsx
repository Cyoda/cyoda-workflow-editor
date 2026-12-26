import type { TransitionEdge } from "@cyoda/workflow-graph";
import { badgesFor } from "../theme/badges.js";
import { shadowColor, themePalette } from "../theme/theme.js";
import { geometry, typography } from "../theme/tokens.js";

interface Props {
  edge: TransitionEdge;
  x: number;
  y: number;
  dimmed: boolean;
  onMouseEnter?: (e: React.MouseEvent) => void;
  onMouseLeave?: (e: React.MouseEvent) => void;
}

export function EdgeLabel({ edge, x, y, dimmed, onMouseEnter, onMouseLeave }: Props) {
  const title = edge.summary.display;
  const badges = badgesFor(edge.summary, {
    manual: edge.manual,
    disabled: edge.disabled,
  });

  return (
    <foreignObject x={x} y={y} width={1} height={1} style={{ overflow: "visible" }}>
      <div
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        style={{
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 3,
          background: themePalette.edgeLabel.fill,
          border: `1px solid ${themePalette.edgeLabel.border}`,
          borderRadius: geometry.labelPill.radius,
          padding: `${geometry.labelPill.paddingY}px ${geometry.labelPill.paddingX}px`,
          boxShadow: `0 1px 2px ${shadowColor(0.08)}`,
          fontFamily: typography.fontFamily,
          opacity: dimmed ? 0.15 : 1,
          transition: "opacity 0.15s ease",
          pointerEvents: onMouseEnter ? "auto" : "none",
          cursor: onMouseEnter ? "default" : undefined,
          userSelect: "none",
          transform: "translate(-50%, -50%)",
          whiteSpace: "nowrap",
        }}
      >
        <div
          style={{
            color: themePalette.edgeLabel.text,
            fontSize: typography.edgeLabel.size,
            fontWeight: typography.edgeLabel.weight,
            letterSpacing: typography.edgeLabel.tracking,
            textTransform: "uppercase",
          }}
        >
          {title}
        </div>
        {badges.length > 0 && (
          <div style={{ display: "flex", gap: 3, flexWrap: "nowrap", justifyContent: "center" }}>
            {badges.map((b, i) => {
              const slot =
                b.key === "manual"
                  ? themePalette.badge.manual
                  : b.key === "processor" || b.key === "execution"
                    ? themePalette.badge.processor
                    : b.key === "criterion"
                      ? themePalette.badge.criterion
                      : themePalette.badge.disabled;
              return (
                <span
                  key={`${b.key}-${i}`}
                  style={{
                    background: slot.fill,
                    border: `1px solid ${slot.border}`,
                    color: themePalette.badge.text,
                    fontSize: typography.badge.size,
                    fontWeight: typography.badge.weight,
                    letterSpacing: typography.badge.tracking,
                    padding: "1px 4px",
                    borderRadius: 8,
                  }}
                >
                  {b.label}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </foreignObject>
  );
}
