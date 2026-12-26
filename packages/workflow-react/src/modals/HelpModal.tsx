import type { ReactNode } from "react";
import { themePalette } from "@cyoda/workflow-viewer/theme";
import { useMessages } from "../i18n/context.js";
import { colors, fonts, ghostBtnStyle, radii } from "../style/tokens.js";
import { ModalFrame } from "./DeleteStateModal.js";

export interface HelpModalProps {
  /** The workflow definition is locked: leave out everything that edits it. */
  readOnly: boolean;
  /** States can be moved and auto-arranged. */
  layoutEditable: boolean;
  /** The host handles saving. */
  canSave: boolean;
  onCancel: () => void;
}

/** Quick-reference legend for node/transition colors, controls and shortcuts. */
export function HelpModal({ readOnly, layoutEditable, canSave, onCancel }: HelpModalProps) {
  const messages = useMessages();
  const h = messages.help;
  const node = themePalette.node;
  const edge = themePalette.edge;

  return (
    <ModalFrame onCancel={onCancel} labelledBy="workflow-help-title">
      <div style={{ width: 480, maxWidth: "85vw" }}>
        <h2 id="workflow-help-title" style={{ margin: 0, fontSize: 16 }}>
          {h.title}
        </h2>
        <div
          style={{
            marginTop: 12,
            maxHeight: "65vh",
            overflowY: "auto",
            paddingRight: 8,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <Section title={h.statesTitle}>
            <ColorRow fill={node.initial.fill} border={node.initial.border} label={h.stateInitial} />
            <ColorRow fill={node.default.fill} border={node.default.border} label={h.stateDefault} />
            <ColorRow fill={node.terminal.fill} border={node.terminal.border} label={h.stateTerminal} />
            <ColorRow fill={colors.canvas} border={colors.danger} label={h.stateError} />
            <ColorRow fill={colors.canvas} border={colors.warning} label={h.stateWarning} />
          </Section>

          <Section title={h.transitionsTitle}>
            <LineRow color={edge.automated} label={h.transitionAutomated} />
            <LineRow color={edge.manual} dashed label={h.transitionManual} />
            <LineRow color={edge.conditional} label={h.transitionConditional} />
            <LineRow color={edge.processing} label={h.transitionProcessing} />
            <LineRow color={edge.terminal} label={h.transitionTerminal} />
            <LineRow color={edge.loop} label={h.transitionLoop} />
            <LineRow color={edge.disabled} label={h.transitionDisabled} />
          </Section>

          <Section title={h.controlsTitle}>
            {!readOnly && <ShortcutRow keys="A" label={h.shortcutAddState} />}
            {layoutEditable && <ShortcutRow keys="L" label={h.shortcutAutoLayout} />}
            {!readOnly && <ShortcutRow keys="Ctrl/⌘ Z" label={h.shortcutUndo} />}
            {!readOnly && <ShortcutRow keys="Ctrl/⌘ ⇧ Z" label={h.shortcutRedo} />}
            {!readOnly && canSave && <ShortcutRow keys="Ctrl/⌘ S" label={h.shortcutSave} />}
            <ShortcutRow keys="Enter" label={h.shortcutSelect} />
            {!readOnly && <ShortcutRow keys="Delete" label={h.shortcutDelete} />}
            <ShortcutRow keys="Esc" label={h.shortcutEscape} />
          </Section>

          <Section title={h.tipsTitle}>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: colors.textSecondary, display: "flex", flexDirection: "column", gap: 6 }}>
              {!readOnly && <li>{h.tipDoubleClick}</li>}
              {!readOnly && <li>{h.tipConnect}</li>}
              <li>{readOnly ? h.tipSelectReadOnly : h.tipSelect}</li>
              {layoutEditable && <li>{h.tipMove}</li>}
            </ul>
          </Section>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
          <button type="button" onClick={onCancel} style={ghostBtnStyle} data-testid="help-modal-close">
            {h.close}
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3
        style={{
          margin: "0 0 8px",
          fontSize: 11,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: colors.textTertiary,
        }}
      >
        {title}
      </h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>{children}</div>
    </div>
  );
}

function ColorRow({ fill, border, label }: { fill: string; border: string; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: colors.text }}>
      <span
        style={{
          width: 22,
          height: 14,
          borderRadius: radii.sm,
          background: fill,
          border: `1.5px solid ${border}`,
          flexShrink: 0,
        }}
      />
      <span>{label}</span>
    </div>
  );
}

function LineRow({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: colors.text }}>
      <svg width="28" height="14" style={{ flexShrink: 0 }} aria-hidden="true">
        <line
          x1="2"
          y1="7"
          x2="26"
          y2="7"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          {...(dashed ? { strokeDasharray: "3 3" } : {})}
        />
      </svg>
      <span>{label}</span>
    </div>
  );
}

function ShortcutRow({ keys, label }: { keys: string; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: colors.text }}>
      <kbd
        style={{
          width: 104,
          boxSizing: "border-box",
          textAlign: "center",
          padding: "2px 6px",
          background: colors.surfaceMuted,
          border: `1px solid ${colors.border}`,
          borderRadius: radii.sm,
          fontSize: 12,
          fontFamily: fonts.mono,
          color: colors.textSecondary,
          whiteSpace: "nowrap",
          flexShrink: 0,
        }}
      >
        {keys}
      </kbd>
      <span>{label}</span>
    </div>
  );
}
