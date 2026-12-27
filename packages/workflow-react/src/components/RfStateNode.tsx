import { memo, useContext, useState, type CSSProperties, type ReactNode } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { HoverContext } from "./HoverContext.js";
import { StateOverlaysContext } from "./StateOverlaysContext.js";
import { useMessages } from "../i18n/context.js";
import type { StateNode } from "@cyoda/workflow-graph";
import {
  geometry,
  paletteFor,
  roleCategoryLabel,
  typography,
  themePalette, shadowColor } from "@cyoda/workflow-viewer/theme";
import { colors } from "../style/tokens.js";
import type { Annotations } from "@cyoda/workflow-core";
import { hasStateTooltip, StateTooltip } from "@cyoda/workflow-viewer";
import { useTheme } from "../style/theme.js";

function StateRoleIcon({ label, color }: { label: string; color: string }): ReactNode {
  const common = {
    width: 10,
    height: 10,
    fill: "none",
    stroke: color,
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (label === "INITIAL") {
    return (
      <svg {...common} viewBox="0 0 10 10">
        <polygon points="2.5,1.5 8.5,5 2.5,8.5" fill={color} stroke="none" />
      </svg>
    );
  }
  if (label === "TERMINAL") {
    return (
      <svg {...common} viewBox="0 0 10 10">
        <rect x="1.8" y="1.8" width="6.4" height="6.4" rx="1" fill={color} stroke="none" />
      </svg>
    );
  }
  return null;
}

const MARK_COLOR = colors.marker;
const MARK_SIZE = 20;

/** Pin on the node's top-left corner, clear of the connection handles. */
function StateMark({ description, testId }: { description: string; testId: string }): ReactNode {
  return (
    <div
      title={description}
      data-testid={testId}
      style={{
        position: "absolute",
        top: -MARK_SIZE / 2,
        left: -MARK_SIZE / 2,
        width: MARK_SIZE,
        height: MARK_SIZE,
        boxSizing: "border-box",
        borderRadius: "50%",
        background: MARK_COLOR,
        border: `2px solid ${colors.canvas}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 4,
      }}
    >
      <svg width={10} height={10} viewBox="0 0 10 10" aria-hidden>
        <path
          d="M5 0.5a3.2 3.2 0 0 0-3.2 3.2C1.8 6 5 9.5 5 9.5S8.2 6 8.2 3.7A3.2 3.2 0 0 0 5 0.5z"
          fill={colors.onMarker}
        />
        <circle cx={5} cy={3.7} r={1.2} fill={MARK_COLOR} />
      </svg>
    </div>
  );
}

const ISSUE_COLOR = {
  error: { fill: colors.danger, on: colors.onDanger },
  warning: { fill: colors.warning, on: colors.onWarning },
};
const ISSUE_SIZE = 16;

/**
 * On the top-right corner: a border colour alone cannot tell an error from a
 * terminal state. The shapes differ too, a disc and a triangle.
 */
function IssueIcon({
  kind,
  description,
  testId,
}: {
  kind: "error" | "warning";
  description: string;
  testId: string;
}): ReactNode {
  const { fill, on } = ISSUE_COLOR[kind];
  const edge = { fill, stroke: colors.canvas, strokeWidth: 1.5 };
  return (
    <div
      title={description}
      data-testid={testId}
      style={{ position: "absolute", top: -ISSUE_SIZE / 2, right: -ISSUE_SIZE / 2, zIndex: 4, lineHeight: 0 }}
    >
      <svg width={ISSUE_SIZE} height={ISSUE_SIZE} viewBox="0 0 16 16" aria-hidden>
        {kind === "error" ? (
          <circle cx={8} cy={8} r={7} style={edge} />
        ) : (
          <path d="M8 1 15.2 14.5H0.8z" strokeLinejoin="round" style={edge} />
        )}
        <path
          d={kind === "error" ? "M8 4.2v4.4M8 11.2v.1" : "M8 5.8v3.8M8 12v.1"}
          style={{ stroke: on, strokeWidth: 1.8, strokeLinecap: "round" }}
        />
      </svg>
    </div>
  );
}

export interface RfStateNodeData {
  node: StateNode;
  hasError: boolean;
  hasWarning: boolean;
  /** Computed by the layout engine. When absent the token defaults are used. */
  size?: { width: number; height: number };
  /** The state's annotations: the source of its hover tooltip. */
  annotations?: Annotations;
}

/**
 * React Flow custom node that visually matches the slim viewer's state
 * chrome. Only interaction affordances (handles, selection ring) differ.
 */
function RfStateNodeImpl({ data, selected, id }: NodeProps<RfStateNodeData>) {
  const { node, hasError, hasWarning, size } = data;
  const { highlightSet } = useContext(HoverContext);
  const dimmed = highlightSet !== null && !highlightSet.has(id);
  const messages = useMessages();
  const overlay = useContext(StateOverlaysContext)?.[node.workflow]?.[node.stateCode];
  const label = overlay?.label;
  const labelDescription = overlay?.labelDescription || label;
  const markDescription = overlay?.marked
    ? overlay.markedLabel || messages.canvas.markedState
    : undefined;
  const palette = paletteFor(node, themePalette.node);
  const { radius, strokeWidth } = geometry.node;
  const width = size?.width ?? geometry.node.width;
  const height = size?.height ?? geometry.node.height;
  const category = roleCategoryLabel(node);
  const [showAnchors, setShowAnchors] = useState(false);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const { rootStyle } = useTheme();

  const issue = hasError ? "error" : hasWarning ? "warning" : null;
  const issueDescription = issue === "error"
    ? messages.canvas.stateErrors
    : issue === "warning"
      ? messages.canvas.stateWarnings
      : undefined;
  // An issue keeps the border, so selection moves to a ring around it.
  const borderColor = issue
    ? ISSUE_COLOR[issue].fill
    : selected
      ? colors.selection
      : palette.border;
  const selectionRing = issue && selected ? `0 0 0 2px ${colors.selection}, ` : "";
  const borderWidth = selected ? strokeWidth + 1 : strokeWidth;

  // React Flow's focusable wrapper takes its accessible name from this element,
  // so everything the overlay shows has to be spelled out here.
  const accessibleName = [
    category ? `${category} state: ${node.stateCode}` : `state: ${node.stateCode}`,
    markDescription,
    label ? labelDescription : undefined,
    issueDescription,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        boxSizing: "border-box",
        fontFamily: typography.fontFamily,
        userSelect: "none",
        opacity: dimmed ? 0.2 : 1,
        // An outline takes no space, so marking a state never moves anything.
        ...(markDescription
          ? { outline: `3px solid ${MARK_COLOR}`, outlineOffset: 2, borderRadius: radius }
          : null),
        transition: "opacity 0.15s ease",
      }}
      data-testid={`rf-state-${node.stateCode}`}
      aria-label={accessibleName}
      data-marked={markDescription ? "" : undefined}
      onMouseEnter={() => setShowAnchors(true)}
      // Hide on press: React Flow's drag swallows the mouse moves that follow.
      onPointerDown={() => setPointer(null)}
      onMouseMove={
        hasStateTooltip(data.annotations)
          ? (e) => setPointer(e.buttons ? null : { x: e.clientX, y: e.clientY })
          : undefined
      }
      onMouseLeave={() => {
        setShowAnchors(false);
        setPointer(null);
      }}
    >
      {ALL_ANCHORS.map(({ side, position, inset }) => (
        <AnchorHandle
          key={side}
          side={side}
          position={position}
          inset={inset}
          color={palette.border}
          active={showAnchors}
        />
      ))}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: palette.fill,
          border: `${borderWidth}px solid ${borderColor}`,
          borderRadius: radius,
          boxShadow: selected
            ? `${selectionRing}0 2px 4px ${shadowColor(0.14)}`
            : `0 1px 2px ${shadowColor(0.08)}`,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
          gap: 2,
          padding: "0 8px",
        }}
      >
        {category && (
          <div
            style={{
              color: palette.meta,
              fontSize: typography.stateCategory.size,
              fontWeight: typography.stateCategory.weight,
              letterSpacing: typography.stateCategory.tracking,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              width: "100%",
              textAlign: "center",
            }}
            data-testid={`rf-state-${node.stateCode}-category`}
          >
            <StateRoleIcon label={category} color={palette.meta} />
            {category}
          </div>
        )}
        <div
          style={{
            color: palette.title,
            fontFamily: typography.monoFamily,
            fontSize: typography.stateTitle.size,
            fontWeight: typography.stateTitle.weight,
            letterSpacing: typography.stateTitle.tracking,
            textAlign: "center",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            maxWidth: "100%",
          }}
        >
          {node.stateCode}
        </div>
        {label && (
          <div
            title={labelDescription}
            data-testid={`rf-state-${node.stateCode}-label`}
            style={{
              flexShrink: 0,
              maxWidth: "100%",
              boxSizing: "border-box",
              padding: "0 6px",
              borderRadius: 8,
              background: colors.canvas,
              border: `1px solid ${palette.border}`,
              color: palette.title,
              fontSize: 11,
              fontWeight: 600,
              lineHeight: "14px",
              fontVariantNumeric: "tabular-nums",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </div>
        )}
      </div>
      {markDescription && (
        <StateMark description={markDescription} testId={`rf-state-${node.stateCode}-mark`} />
      )}
      {pointer && (
        <StateTooltip
          stateCode={node.stateCode}
          annotations={data.annotations}
          x={pointer.x}
          y={pointer.y}
          themeStyle={rootStyle}
        />
      )}
      {issue && issueDescription && (
        <IssueIcon kind={issue} description={issueDescription} testId={`rf-state-${node.stateCode}-issue`} />
      )}
    </div>
  );
}

type AnchorSide =
  | "top"
  | "right"
  | "bottom"
  | "left"
  | "top-left"
  | "top-right"
  | "right-top"
  | "right-bottom"
  | "bottom-left"
  | "bottom-right"
  | "left-top"
  | "left-bottom";

type AnchorSpec = {
  side: AnchorSide;
  position: Position;
  inset: number;
};

/** All 12 anchors: 3 per side (left/center/right or top/center/bottom). */
const ALL_ANCHORS: ReadonlyArray<AnchorSpec> = [
  { side: "top-left", position: Position.Top, inset: 0.28 },
  { side: "top", position: Position.Top, inset: 0.5 },
  { side: "top-right", position: Position.Top, inset: 0.72 },
  { side: "right-top", position: Position.Right, inset: 0.28 },
  { side: "right", position: Position.Right, inset: 0.5 },
  { side: "right-bottom", position: Position.Right, inset: 0.72 },
  { side: "bottom-left", position: Position.Bottom, inset: 0.28 },
  { side: "bottom", position: Position.Bottom, inset: 0.5 },
  { side: "bottom-right", position: Position.Bottom, inset: 0.72 },
  { side: "left-top", position: Position.Left, inset: 0.28 },
  { side: "left", position: Position.Left, inset: 0.5 },
  { side: "left-bottom", position: Position.Left, inset: 0.72 },
];

const DOT_SIZE = 8;
const VISIBLE_HANDLE_THICKNESS = 16;
const SPLIT_HANDLE_SIZE = 18;

/**
 * The outer node border is the canonical anchor line for the interactive canvas.
 * Keep the visible dot, the real React Flow handle, and the hidden compatibility
 * handle centered on that same line so the user sees the true edge attachment.
 */
function anchorGeometry(position: Position, inset: number) {
  return {
    dotOffset: {
      ...dotEdgeOffset(position, DOT_SIZE / 2),
      ...dotAlongEdgeOffset(position, inset, DOT_SIZE / 2),
    },
    handleOffset: {
      ...handleEdgeOffset(position),
      ...handleAlongEdgeOffset(position, inset),
    },
  } satisfies Record<string, CSSProperties>;
}

function dotEdgeOffset(position: Position, halfThickness: number): CSSProperties {
  if (position === Position.Top) return { top: -halfThickness };
  if (position === Position.Bottom) return { bottom: -halfThickness };
  if (position === Position.Left) return { left: -halfThickness };
  return { right: -halfThickness };
}

function dotAlongEdgeOffset(
  position: Position,
  inset: number,
  halfSize: number,
): CSSProperties {
  if (position === Position.Top || position === Position.Bottom) {
    return { left: `calc(${inset * 100}% - ${halfSize}px)` };
  }
  return { top: `calc(${inset * 100}% - ${halfSize}px)` };
}

function handleEdgeOffset(position: Position): CSSProperties {
  if (position === Position.Top) return { top: -(VISIBLE_HANDLE_THICKNESS / 2) };
  if (position === Position.Bottom) return { bottom: -(VISIBLE_HANDLE_THICKNESS / 2) };
  if (position === Position.Left) return { left: -(VISIBLE_HANDLE_THICKNESS / 2) };
  return { right: -(VISIBLE_HANDLE_THICKNESS / 2) };
}

function handleAlongEdgeOffset(position: Position, inset: number): CSSProperties {
  if (position === Position.Top || position === Position.Bottom) {
    return { left: `${inset * 100}%` };
  }
  return { top: `${inset * 100}%` };
}

function AnchorHandle({
  side,
  position,
  inset,
  color,
  active = true,
}: {
  side: AnchorSide;
  position: Position;
  inset: number;
  color: string;
  active?: boolean;
}) {
  const geo = anchorGeometry(position, inset);
  const handleStyle = visibleHandleStyle(position, geo.handleOffset, side.includes("-"), active);

  // Small visible dot centered on the edge, non-interactive.
  const dotStyle: CSSProperties = {
    position: "absolute",
    width: DOT_SIZE,
    height: DOT_SIZE,
    background: color,
    borderRadius: "50%",
    pointerEvents: "none",
    zIndex: 3,
    opacity: active ? 1 : 0,
    transition: "opacity 120ms ease",
    ...geo.dotOffset,
  };

  return (
    <>
      {/* Render target below source so drag gestures begin from the source handle
          when both overlap in Loose mode. Otherwise React Flow treats a
          source-to-target drag as target-to-source and reverses the edge. */}
      <Handle
        id={side}
        type="target"
        position={position}
        style={handleStyle}
      />
      {/* Large transparent hit area spanning most of the edge for forgiving drops. */}
      <Handle
        id={side}
        type="source"
        position={position}
        style={handleStyle}
      />
      <div style={dotStyle} />
    </>
  );
}

function visibleHandleStyle(
  position: Position,
  offset: CSSProperties,
  isSplit: boolean,
  active: boolean,
): CSSProperties {
  const isVertical = position === Position.Top || position === Position.Bottom;
  return {
    background: "transparent",
    border: "none",
    borderRadius: 0,
    width: isVertical ? (isSplit ? SPLIT_HANDLE_SIZE : "80%") : VISIBLE_HANDLE_THICKNESS,
    height: isVertical ? VISIBLE_HANDLE_THICKNESS : isSplit ? SPLIT_HANDLE_SIZE : "80%",
    zIndex: 2,
    opacity: active ? 1 : 0,
    pointerEvents: active ? "auto" : "none",
    transition: "opacity 120ms ease",
    ...offset,
  };
}



export const RfStateNode = memo(RfStateNodeImpl);
