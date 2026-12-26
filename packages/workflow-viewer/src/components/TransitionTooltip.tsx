import { createPortal } from "react-dom";
import type { Annotations, Criterion, Processor, Transition } from "@cyoda/workflow-core";
import { shadowColor, themeVars } from "../theme/theme.js";
import { typography } from "../theme/tokens.js";

interface Props {
  transition: Transition;
  x: number;
  y: number;
  /** The themed root's style: a portal is outside the root. */
  themeStyle?: React.CSSProperties;
}

/** A well-known annotation key's value, only when it's a non-empty string. */
export function readAnnotationText(
  annotations: Annotations | undefined,
  key: "displayName" | "description",
): string | undefined {
  const v = annotations?.[key];
  return typeof v === "string" && v.trim().length > 0 ? v.trim() : undefined;
}

export function AnnotationLines({ annotations }: { annotations: Annotations | undefined }) {
  const name = readAnnotationText(annotations, "displayName");
  const desc = readAnnotationText(annotations, "description");
  if (!name && !desc) return null;
  return (
    <>
      {name && <div style={{ fontWeight: 600, fontSize: 12 }}>{name}</div>}
      {desc && <div style={{ fontSize: 11, color: themeVars.textTertiary }}>{desc}</div>}
    </>
  );
}

export function TransitionTooltip({ transition, x, y, themeStyle }: Props) {
  return createPortal(
    <div
      style={{
        ...themeStyle,
        position: "fixed",
        left: x + 12,
        top: y + 12,
        zIndex: 100,
        background: themeVars.raised,
        border: `1px solid ${themeVars.divider}`,
        borderRadius: 6,
        boxShadow: `0 4px 12px ${shadowColor(0.12)}`,
        padding: "10px 12px",
        maxWidth: 480,
        overflowWrap: "break-word",
        fontFamily: typography.fontFamily,
        fontSize: 12,
        color: themeVars.text,
        pointerEvents: "none",
      }}
    >
      <div style={{ fontWeight: 700, fontSize: 11, letterSpacing: "0.06em", marginBottom: 8, color: themeVars.textTertiary, textTransform: "uppercase" }}>
        {transition.name}
      </div>
      <AnnotationLines annotations={transition.annotations} />

      {(transition.criterion || transition.criterionAnnotations) && (
        <section style={{ marginBottom: transition.processors?.length ? 8 : 0 }}>
          <div style={{ fontWeight: 600, fontSize: 10, letterSpacing: "0.05em", color: themeVars.textTertiary, textTransform: "uppercase", marginBottom: 4 }}>
            Criterion
          </div>
          <AnnotationLines annotations={transition.criterionAnnotations} />
          {transition.criterion && <CriterionView criterion={transition.criterion} />}
        </section>
      )}

      {!!transition.processors?.length && (
        <section>
          <div style={{ fontWeight: 600, fontSize: 10, letterSpacing: "0.05em", color: themeVars.textTertiary, textTransform: "uppercase", marginBottom: 4 }}>
            Processors
          </div>
          {transition.processors.map((p, i) => (
            <ProcessorView key={i} processor={p} />
          ))}
        </section>
      )}

      {!transition.criterion && !transition.criterionAnnotations && !transition.processors?.length && (
        <div style={{ color: themeVars.textTertiary, fontStyle: "italic" }}>No criterion or processors</div>
      )}
    </div>,
    document.body,
  );
}

function CriterionView({ criterion, depth = 0 }: { criterion: Criterion; depth?: number }) {
  const indent = depth * 12;
  const base: React.CSSProperties = { paddingLeft: indent, marginBottom: 3 };

  if (criterion.type === "simple") {
    return (
      <div style={{ ...base, overflowWrap: "break-word" }}>
        <Chip color="blue">{criterion.operation}</Chip>
        <code style={{ fontSize: 11, marginLeft: 4 }}>{criterion.jsonPath}</code>
        {criterion.value !== undefined && (
          <span style={{ marginLeft: 4, color: themeVars.textTertiary }}>= {JSON.stringify(criterion.value)}</span>
        )}
      </div>
    );
  }
  if (criterion.type === "lifecycle") {
    return (
      <div style={base}>
        <Chip color="purple">{criterion.field}</Chip>
        <Chip color="blue" style={{ marginLeft: 4 }}>{criterion.operation}</Chip>
        {criterion.value !== undefined && (
          <span style={{ marginLeft: 4, color: themeVars.textTertiary }}>{JSON.stringify(criterion.value)}</span>
        )}
      </div>
    );
  }
  if (criterion.type === "function") {
    return (
      <div style={base}>
        <Chip color="green">fn</Chip>
        <code style={{ fontSize: 11, marginLeft: 4 }}>{criterion.function.name}</code>
        {criterion.function.criterion && (
          <CriterionView criterion={criterion.function.criterion} depth={depth + 1} />
        )}
      </div>
    );
  }
  if (criterion.type === "array") {
    return (
      <div style={{ ...base, overflowWrap: "break-word" }}>
        <Chip color="orange">array</Chip>
        {criterion.operation !== undefined && (
          <Chip color="blue" style={{ marginLeft: 4 }}>{criterion.operation}</Chip>
        )}
        <code style={{ fontSize: 11, marginLeft: 4 }}>{criterion.jsonPath}</code>
      </div>
    );
  }
  if (criterion.type === "group") {
    return (
      <div style={base}>
        <Chip color="slate">{criterion.operator}</Chip>
        <div style={{ marginTop: 3 }}>
          {criterion.conditions.map((c, i) => (
            <CriterionView key={i} criterion={c} depth={depth + 1} />
          ))}
        </div>
      </div>
    );
  }
  return null;
}

function ProcessorView({ processor }: { processor: Processor }) {
  // An absent executionMode reads as SYNC, the documented default at fire
  // (spec §4a) — not ASYNC_NEW_TX. Only an *explicit* ASYNC_NEW_TX is the
  // true default and stays badge-less; matches ProcessorForm's
  // summarizeProcessor.
  const mode = processor.executionMode ?? "SYNC";
  return (
    <div style={{ marginBottom: 4 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        <code style={{ fontSize: 11, fontWeight: 600 }}>{processor.name}</code>
        {mode !== "ASYNC_NEW_TX" && <Chip color="blue">{mode.replace(/_/g, " ")}</Chip>}
        {processor.startNewTxOnDispatch === true && <Chip color="green">NEW TX</Chip>}
        {processor.config?.calculationNodesTags && (
          <Chip color="slate">{processor.config.calculationNodesTags}</Chip>
        )}
      </div>
      <AnnotationLines annotations={processor.annotations} />
    </div>
  );
}

function Chip({ children, color, style }: { children: React.ReactNode; color: "blue" | "green" | "orange" | "purple" | "slate"; style?: React.CSSProperties }) {
  const colors: Record<string, { bg: string; text: string }> = {
    blue:   { bg: themeVars.infoBg, text: themeVars.info },
    green:  { bg: themeVars.chipGreenBg, text: themeVars.chipGreenText },
    orange: { bg: themeVars.cautionBg, text: themeVars.chipOrangeText },
    purple: { bg: themeVars.chipPurpleBg, text: themeVars.chipPurpleText },
    slate:  { bg: themeVars.hover, text: themeVars.textMuted },
  };
  const entry = colors[color] ?? colors["slate"]!;
  const { bg, text } = entry;
  return (
    <span style={{ background: bg, color: text, borderRadius: 3, padding: "1px 5px", fontSize: 10, fontWeight: 600, letterSpacing: "0.03em", ...style }}>
      {children}
    </span>
  );
}
