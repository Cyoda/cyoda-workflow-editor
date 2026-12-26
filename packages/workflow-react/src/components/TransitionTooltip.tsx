import type { Criterion, Processor, Transition } from "@cyoda/workflow-core";
import { AnnotationLines } from "@cyoda/workflow-viewer";
import { typography, shadowColor } from "@cyoda/workflow-viewer/theme";
import { useTheme } from "../style/theme.js";
import { colors } from "../style/tokens.js";

interface Props {
  transition: Transition;
  x: number;
  y: number;
}

export function TransitionTooltip({ transition, x, y }: Props) {
  const { rootStyle } = useTheme();
  return (
    <div
      style={{
        ...rootStyle,
        position: "fixed",
        left: x + 14,
        top: y + 14,
        zIndex: 9999,
        background: colors.raised,
        border: `1px solid ${colors.divider}`,
        borderRadius: 6,
        boxShadow: `0 4px 12px ${shadowColor(0.12)}`,
        padding: "10px 12px",
        maxWidth: 480,
        overflowWrap: "break-word",
        fontFamily: typography.fontFamily,
        fontSize: 12,
        color: colors.text,
        pointerEvents: "none",
      }}
    >
      <div style={{ fontWeight: 700, fontSize: 11, letterSpacing: "0.06em", marginBottom: 8, color: colors.textTertiary, textTransform: "uppercase" }}>
        {transition.name}
      </div>
      <AnnotationLines annotations={transition.annotations} />

      {(transition.criterion || transition.criterionAnnotations) && (
        <section style={{ marginBottom: transition.processors?.length ? 8 : 0 }}>
          <Label>Criterion</Label>
          <AnnotationLines annotations={transition.criterionAnnotations} />
          {transition.criterion && <CriterionView criterion={transition.criterion} />}
        </section>
      )}

      {!!transition.processors?.length && (
        <section>
          <Label>Processors</Label>
          {transition.processors.map((p, i) => <ProcessorView key={i} processor={p} />)}
        </section>
      )}

      {!transition.criterion && !transition.criterionAnnotations && !transition.processors?.length && (
        <div style={{ color: colors.textTertiary, fontStyle: "italic" }}>No criterion or processors</div>
      )}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontWeight: 600, fontSize: 10, letterSpacing: "0.05em", color: colors.textTertiary, textTransform: "uppercase", marginBottom: 4 }}>
      {children}
    </div>
  );
}

function CriterionView({ criterion, depth = 0 }: { criterion: Criterion; depth?: number }) {
  const indent = depth * 12;
  const s: React.CSSProperties = { paddingLeft: indent, marginBottom: 3 };

  if (criterion.type === "simple") return (
    <div style={{ ...s, overflowWrap: "break-word" }}>
      <Chip color="blue">{criterion.operation}</Chip>
      <code style={{ fontSize: 11, marginLeft: 4 }}>{criterion.jsonPath}</code>
      {criterion.value !== undefined && <span style={{ marginLeft: 4, color: colors.textTertiary }}>= {JSON.stringify(criterion.value)}</span>}
    </div>
  );
  if (criterion.type === "lifecycle") return (
    <div style={s}>
      <Chip color="purple">{criterion.field}</Chip>
      <Chip color="blue" style={{ marginLeft: 4 }}>{criterion.operation}</Chip>
      {criterion.value !== undefined && <span style={{ marginLeft: 4, color: colors.textTertiary }}>{JSON.stringify(criterion.value)}</span>}
    </div>
  );
  if (criterion.type === "function") return (
    <div style={s}>
      <Chip color="green">fn</Chip>
      <code style={{ fontSize: 11, marginLeft: 4 }}>{criterion.function.name}</code>
      {criterion.function.criterion && <CriterionView criterion={criterion.function.criterion} depth={depth + 1} />}
    </div>
  );
  if (criterion.type === "array") return (
    <div style={{ ...s, overflowWrap: "break-word" }}>
      <Chip color="orange">array</Chip>
      {criterion.operation !== undefined && (
        <Chip color="blue" style={{ marginLeft: 4 }}>{criterion.operation}</Chip>
      )}
      <code style={{ fontSize: 11, marginLeft: 4 }}>{criterion.jsonPath}</code>
    </div>
  );
  if (criterion.type === "group") return (
    <div style={s}>
      <Chip color="slate">{criterion.operator}</Chip>
      <div style={{ marginTop: 3 }}>
        {criterion.conditions.map((c, i) => <CriterionView key={i} criterion={c} depth={depth + 1} />)}
      </div>
    </div>
  );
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
        {processor.config?.calculationNodesTags && <Chip color="slate">{processor.config.calculationNodesTags}</Chip>}
      </div>
      <AnnotationLines annotations={processor.annotations} />
    </div>
  );
}

function Chip({ children, color, style }: { children: React.ReactNode; color: "blue" | "green" | "orange" | "purple" | "slate"; style?: React.CSSProperties }) {
  const palette: Record<string, { bg: string; text: string }> = {
    blue:   { bg: colors.infoBg, text: colors.info },
    green:  { bg: colors.chipGreenBg, text: colors.chipGreenText },
    orange: { bg: colors.cautionBg, text: colors.chipOrangeText },
    purple: { bg: colors.chipPurpleBg, text: colors.chipPurpleText },
    slate:  { bg: colors.hover, text: colors.textMuted },
  };
  const { bg, text } = palette[color] ?? palette["slate"]!;
  return (
    <span style={{ background: bg, color: text, borderRadius: 3, padding: "1px 5px", fontSize: 10, fontWeight: 600, letterSpacing: "0.03em", ...style }}>
      {children}
    </span>
  );
}
