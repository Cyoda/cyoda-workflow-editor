import type { CSSProperties } from "react";
import type { WorkflowPalette } from "./tokens.js";

/**
 * Themes for the viewer and the editor.
 *
 * `ROLES` is the single source of colour. The 24 public tokens are roles too;
 * the rest (fills, tints, dividers, ...) are internal and follow a public token
 * when a host overrides it. Components never use the values directly: they use
 * `themeVars`, whose CSS variables are set by `themeStyle` on each root.
 */

export interface WorkflowThemeColors {
  /** Diagram background. */
  canvas: string;
  /** Panels, inputs and transition labels. Menus and dialogs derive from it. */
  surface: string;
  /** Tab strip, toolbar, inspector and minimap. */
  surfaceMuted: string;
  /** Outlines of controls and panels. Dividers derive from it. */
  border: string;
  text: string;
  /** Secondary text and icons. */
  textMuted: string;
  /** Primary buttons, links and the active tab. */
  accent: string;
  /** Text on `accent`. Chosen by contrast when only `accent` is overridden. */
  onAccent: string;
  danger: string;
  warning: string;
  info: string;
  /** The ring and pin on a state marked by `stateOverlays`. */
  marker: string;
  /** The outline of selected states and of the active tab. */
  selection: string;
  /** The keyboard focus ring. */
  focus: string;
  /** Advanced: the diagram's state colours carry meaning. Fills derive from them. */
  stateDefault: string;
  stateInitial: string;
  stateTerminal: string;
  /** Advanced: the diagram's transition colours carry meaning. */
  edgeAutomated: string;
  edgeManual: string;
  edgeConditional: string;
  edgeProcessing: string;
  edgeTerminal: string;
  edgeLoop: string;
  edgeDisabled: string;
}

export type WorkflowThemeBase = "light" | "dark";

/**
 * A built-in theme, or one with some colours replaced. Colours are `#RGB` or
 * `#RRGGBB`; other values are ignored.
 */
export type WorkflowTheme =
  | WorkflowThemeBase
  | { base?: WorkflowThemeBase; colors?: Partial<WorkflowThemeColors> };

type Token = keyof WorkflowThemeColors;

/**
 * How a role follows its token: `shift` moves by the same offset (neutrals),
 * `tint` takes the hue and relative chroma but keeps its own luminance, and so
 * its contrast,
 * `same` copies the token, `on` is the readable text colour on the token.
 */
type Follow = "shift" | "tint" | "same" | "on";
type Role = readonly [light: string, dark: string, from?: Token, how?: Follow];

const INK = "#111820";
const PAPER = "#FFFFFF";

const ROLES = {
  // Public tokens
  canvas: ["#FFFFFF", "#111820"],
  surface: ["#FFFFFF", "#1E2631"],
  surfaceMuted: ["#F8FAFC", "#181F29"],
  border: ["#CBD5E1", "#6C7787"],
  text: ["#0F172A", "#E8EBF1"],
  textMuted: ["#475569", "#ADB7C4"],
  accent: ["#2563EB", "#739EFC"],
  onAccent: ["#FFFFFF", "#111820", "accent", "on"],
  danger: ["#DC2626", "#FC6E63"],
  warning: ["#D97706", "#FCA14E"],
  info: ["#1D4ED8", "#A1C1E4"],
  marker: ["#4338CA", "#6D65EF"],
  selection: ["#0F172A", "#F1F4F8"],
  focus: ["#2563EB", "#A7C4FE", "accent", "tint"],
  stateDefault: ["#7DD3FC", "#3D97C1"],
  stateInitial: ["#059669", "#49C895"],
  stateTerminal: ["#FDA4AF", "#CA6477"],
  edgeAutomated: ["#64748B", "#B1BFD1"],
  edgeManual: ["#8B5CF6", "#8760EB"],
  edgeConditional: ["#F59E0B", "#F2C35E"],
  edgeProcessing: ["#0EA5E9", "#43BEFD"],
  edgeTerminal: ["#FB7185", "#E77687"],
  edgeLoop: ["#14B8A6", "#9AF2DE"],
  edgeDisabled: ["#CBD5E1", "#657184"],

  // Surfaces and lines
  raised: ["#FFFFFF", "#262E3B", "surface", "shift"],
  hover: ["#F1F5F9", "#2C3644", "surface", "shift"],
  divider: ["#E2E8F0", "#38414D", "border", "shift"],
  raisedBorder: ["#D1D5DB", "#38414D", "border", "shift"],
  gridDots: ["#91919A", "#4A5564", "canvas", "shift"],
  minimapNode: ["#E2E2E2", "#7D899A", "canvas", "shift"],
  minimapBg: ["#FFFFFF", "#181F29", "surfaceMuted", "shift"],
  minimapFrame: ["#CBD5E1", "#6C7787", "border", "same"],

  // Text
  textSecondary: ["#334155", "#ADB7C4", "textMuted", "shift"],
  textTertiary: ["#64748B", "#ADB7C4", "textMuted", "shift"],
  textDisabled: ["#94A3B8", "#68717E", "textMuted", "shift"],
  iconDisabled: ["#CBD5E1", "#68717E", "textMuted", "shift"],

  /** Browser defaults in light, so that unstyled controls stay as they were. */
  controlText: ["#000000", "#E8EBF1", "text", "same"],
  placeholder: ["#757575", "#ADB7C4", "textMuted", "shift"],
  lineNumber: ["#237893", "#97A3B3", "textMuted", "shift"],
  attributionText: ["#999999", "#ADB7C4", "textMuted", "shift"],

  // Actions
  save: ["#161616", "#739EFC", "accent", "same"],
  onSave: ["#FFFFFF", "#111820", "accent", "on"],
  segment: ["#2E63D6", "#739EFC", "accent", "same"],
  pill: ["#0F172A", "#2C3644", "surface", "shift"],
  onPill: ["#FFFFFF", "#E8EBF1"],
  onDanger: ["#FFFFFF", "#111820", "danger", "on"],
  onInfo: ["#FFFFFF", "#111820", "info", "on"],
  onMarker: ["#FFFFFF", "#FFFFFF", "marker", "on"],
  onWarning: ["#FFFFFF", "#111820", "warning", "on"],

  // Status tints
  dangerText: ["#B91C1C", "#FC6E63", "danger", "tint"],
  dangerTextStrong: ["#991B1B", "#FC6E63", "danger", "tint"],
  dangerBg: ["#FEF2F2", "#4C221E", "danger", "tint"],
  dangerBorder: ["#FCA5A5", "#BC5F55", "danger", "tint"],
  warningText: ["#B45309", "#FCA14E", "warning", "tint"],
  warningTextStrong: ["#92400E", "#FCA14E", "warning", "tint"],
  warningBg: ["#FFFBEB", "#432A13", "warning", "tint"],
  warningBorder: ["#FCD34D", "#845831", "warning", "tint"],
  warningIconBg: ["#FEF3C7", "#432A13", "warning", "tint"],
  cautionBg: ["#FFF7ED", "#432A13", "warning", "tint"],
  cautionBorder: ["#FED7AA", "#845831", "warning", "tint"],
  cautionText: ["#9A3412", "#FCA14E", "warning", "tint"],
  infoBg: ["#EFF6FF", "#2A3F58", "info", "tint"],
  infoBgStrong: ["#DBEAFE", "#23304B", "info", "tint"],
  infoBorder: ["#93C5FD", "#556576", "info", "tint"],
  infoBorderSoft: ["#BFDBFE", "#556576", "info", "tint"],

  // Chips
  chipGreenBg: ["#F0FDF4", "#103A29", "stateInitial", "tint"],
  chipGreenText: ["#15803D", "#93D5B5", "stateInitial", "tint"],
  chipOrangeText: ["#C2410C", "#FCA14E", "warning", "tint"],
  chipPurpleBg: ["#FAF5FF", "#352D4A", "edgeManual", "tint"],
  chipPurpleText: ["#7E22CE", "#CDBAF8", "edgeManual", "tint"],
  chipSkyText: ["#0369A1", "#9BCCE6", "stateDefault", "tint"],
  noteBg: ["#FEFCE8", "#3A2F15"],
  noteBorder: ["#FDE047", "#76602F"],

  // Diagram
  nodeDefaultFill: ["#F0F9FF", "#183544", "stateDefault", "tint"],
  nodeDefaultMeta: ["#0369A1", "#9BCCE6", "stateDefault", "tint"],
  nodeDefaultTitle: ["#082F49", "#E5F1F7", "stateDefault", "tint"],
  nodeInitialFill: ["#D1FAE5", "#103A29", "stateInitial", "tint"],
  nodeInitialMeta: ["#047857", "#93D5B5", "stateInitial", "tint"],
  nodeInitialTitle: ["#022C22", "#E3F3EB", "stateInitial", "tint"],
  nodeTerminalFill: ["#FFF1F2", "#49252B", "stateTerminal", "tint"],
  nodeTerminalMeta: ["#BE123C", "#F2B0B9", "stateTerminal", "tint"],
  nodeTerminalTitle: ["#4C0519", "#FBE9EB", "stateTerminal", "tint"],
  badgeManualFill: ["#F5F3FF", "#352D4A", "edgeManual", "tint"],
  badgeManualBorder: ["#DDD6FE", "#675A8B", "edgeManual", "tint"],
  badgeProcessorFill: ["#F0F9FF", "#193746", "edgeProcessing", "tint"],
  badgeProcessorBorder: ["#BAE6FD", "#386A84", "edgeProcessing", "tint"],
  badgeCriterionFill: ["#FFFBEB", "#3F3110", "edgeConditional", "tint"],
  badgeCriterionBorder: ["#FDE68A", "#786028", "edgeConditional", "tint"],

  // JSON editor (dark, or light with overrides)
  codeKey: ["#0369A1", "#9BCCE6", "stateDefault", "tint"],
  codeString: ["#047857", "#93D5B5", "stateInitial", "tint"],
  codeNumber: ["#92400E", "#F2C35E", "edgeConditional", "tint"],
  codeKeyword: ["#6D28D9", "#AD90F4", "edgeManual", "tint"],
} as const satisfies Record<string, Role>;

export type ThemeRole = keyof typeof ROLES;
export type ResolvedColors = Record<ThemeRole, string>;

export interface ResolvedTheme {
  base: WorkflowThemeBase;
  /** Every role as `#RRGGBB`. */
  colors: ResolvedColors;
  /** True when at least one override took effect. */
  customised: boolean;
}

const roleNames = Object.keys(ROLES) as ThemeRole[];

/**
 * Not plain colours: a translucent fill, the terminal ring, and shadows, which
 * need more strength to read on dark surfaces.
 */
const EXTRAS = {
  edgeLabelFill: { light: "#FFFFFFF2", from: "surface", alpha: "F2" },
  terminalRing: { light: "#FFFFFFBF", from: "stateTerminal", alpha: "" },
  attributionBg: { light: "#FFFFFF80", from: "canvas", alpha: "00" },
  minimapMask: { light: "#F0F0F099", from: "canvas", alpha: "99" },
} as const;
type ExtraRole = keyof typeof EXTRAS;

const varName = (role: string) => `--cyoda-wf-${role.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

/**
 * Every role as a CSS value. Outside a themed root, and before a root sets its
 * variables, a role falls back to its light value.
 */
export const themeVars = {
  ...Object.fromEntries(roleNames.map((r) => [r, `var(${varName(r)}, ${ROLES[r][0]})`])),
  ...Object.fromEntries(
    Object.entries(EXTRAS).map(([r, e]) => [r, `var(${varName(r)}, ${e.light})`]),
  ),
} as Record<ThemeRole | ExtraRole, string>;

/** A shadow colour of the given light-theme opacity. */
export function shadowColor(alpha: number): string {
  return `rgba(var(--cyoda-wf-shadow, 15, 23, 42), min(var(--cyoda-wf-shadow-max, 1), ${alpha} * var(--cyoda-wf-shadow-gain, 1) + var(--cyoda-wf-shadow-base, 0)))`;
}

/** The dimmed page behind a dialog. */
export const scrim = "var(--cyoda-wf-scrim, rgba(15, 23, 42, 0.4))";

/** Arrow of a `<select>`: a data URI cannot read a variable, so it is one. */
const chevron = (stroke: string) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpolyline points='2,4 6,8 10,4' fill='none' stroke='%23${stroke.slice(1)}' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`;
export const chevronImage = `var(--cyoda-wf-chevron, ${chevron(ROLES.textSecondary[0])})`;

/** `workflowPalette` with theme-aware values, for rendering. */
export const themePalette: Omit<WorkflowPalette, "neutrals"> = {
  node: {
    default: {
      fill: themeVars.nodeDefaultFill,
      border: themeVars.stateDefault,
      meta: themeVars.nodeDefaultMeta,
      title: themeVars.nodeDefaultTitle,
    },
    initial: {
      fill: themeVars.nodeInitialFill,
      border: themeVars.stateInitial,
      meta: themeVars.nodeInitialMeta,
      title: themeVars.nodeInitialTitle,
    },
    terminal: {
      fill: themeVars.nodeTerminalFill,
      border: themeVars.stateTerminal,
      meta: themeVars.nodeTerminalMeta,
      title: themeVars.nodeTerminalTitle,
      innerRing: themeVars.terminalRing,
    },
  },
  edge: {
    automated: themeVars.edgeAutomated,
    manual: themeVars.edgeManual,
    conditional: themeVars.edgeConditional,
    processing: themeVars.edgeProcessing,
    terminal: themeVars.edgeTerminal,
    loop: themeVars.edgeLoop,
    disabled: themeVars.edgeDisabled,
    arrowhead: themeVars.edgeAutomated,
  },
  edgeLabel: {
    fill: themeVars.edgeLabelFill,
    border: themeVars.divider,
    text: themeVars.textMuted,
  },
  badge: {
    manual: { fill: themeVars.badgeManualFill, border: themeVars.badgeManualBorder },
    processor: { fill: themeVars.badgeProcessorFill, border: themeVars.badgeProcessorBorder },
    criterion: { fill: themeVars.badgeCriterionFill, border: themeVars.badgeCriterionBorder },
    disabled: { fill: themeVars.surfaceMuted, border: themeVars.divider },
    text: themeVars.textMuted,
  },
};

// ── Resolving ────────────────────────────────────────────────────────────────

/** `#RGB` / `#RRGGBB` as upper-case `#RRGGBB`, or null. */
function parseHex(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return null;
  const digits = match[1]!;
  const full = digits.length === 3 ? digits.replace(/./g, "$&$&") : digits;
  return `#${full.toUpperCase()}`;
}

export function resolveTheme(theme: WorkflowTheme = "light"): ResolvedTheme {
  const base = (typeof theme === "string" ? theme : theme.base) === "dark" ? "dark" : "light";
  const index = base === "dark" ? 1 : 0;
  const colors = Object.fromEntries(roleNames.map((r) => [r, ROLES[r][index]])) as ResolvedColors;

  const overrides = new Map<ThemeRole, string>();
  if (typeof theme !== "string") {
    for (const [name, value] of Object.entries(theme.colors ?? {})) {
      const hex = parseHex(value);
      // Only the public tokens: internal roles are not part of the API.
      if (hex && PUBLIC_TOKENS.has(name)) overrides.set(name as Token, hex);
    }
  }
  for (const role of roleNames) {
    const [light, dark, from, how] = ROLES[role] as Role;
    const own = overrides.get(role);
    const source = from && overrides.get(from);
    if (own) colors[role] = own;
    else if (from && source) {
      const old = ROLES[from][index];
      if (source !== old) colors[role] = follow(index ? dark : light, old, source, how!);
    }
  }
  return { base, colors, customised: overrides.size > 0 };
}

const PUBLIC_TOKENS: ReadonlySet<string> = new Set<Token>([
  "canvas", "surface", "surfaceMuted", "border", "text", "textMuted", "accent", "onAccent",
  "danger", "warning", "info", "marker", "selection", "focus",
  "stateDefault", "stateInitial", "stateTerminal",
  "edgeAutomated", "edgeManual", "edgeConditional", "edgeProcessing", "edgeTerminal", "edgeLoop", "edgeDisabled",
]);

function follow(role: string, oldToken: string, newToken: string, how: Follow): string {
  if (how === "same") return newToken;
  if (how === "on") return contrastRatio(PAPER, newToken) >= contrastRatio(INK, newToken) ? PAPER : INK;
  const r = toLab(role);
  const from = toLab(oldToken);
  const to = toLab(newToken);
  if (how === "shift") return toHex(r[0] + to[0] - from[0], r[1] + to[1] - from[1], r[2] + to[2] - from[2]);
  const chroma = (Math.hypot(r[1], r[2]) * Math.hypot(to[1], to[2])) / (Math.hypot(from[1], from[2]) || 1);
  const turn = Math.atan2(r[2], r[1]) - Math.atan2(from[2], from[1]);
  const hue = Math.atan2(to[2], to[1]) + turn;
  const target = luminance(role);
  let low = 0;
  let high = 1;
  let result = role;
  for (let i = 0; i < 14; i++) {
    const mid = (low + high) / 2;
    result = toHex(mid, chroma * Math.cos(hue), chroma * Math.sin(hue));
    if (luminance(result) < target) low = mid;
    else high = mid;
  }
  return result;
}

/**
 * Inline style for a themed root: the variables, plus the text colour and
 * `color-scheme` that stop a host's own theme from leaking into our controls.
 */
export function themeStyle({ base, colors }: ResolvedTheme): CSSProperties {
  const dark = base === "dark";
  const style: Record<string, string> = { color: themeVars.text, colorScheme: base };
  if (dark || colors.accent !== ROLES.accent[0]) style["accentColor"] = colors.accent;
  for (const role of roleNames) style[varName(role)] = colors[role];
  for (const [role, e] of Object.entries(EXTRAS)) {
    style[varName(role)] = dark || colors[e.from] !== ROLES[e.from][0] ? colors[e.from] + e.alpha : e.light;
  }
  style["--cyoda-wf-shadow"] = dark ? "4, 8, 13" : "15, 23, 42";
  style["--cyoda-wf-shadow-gain"] = dark ? "2" : "1";
  style["--cyoda-wf-shadow-base"] = dark ? "0.12" : "0";
  style["--cyoda-wf-shadow-max"] = dark ? "0.72" : "1";
  style["--cyoda-wf-scrim"] = dark ? "rgba(4, 8, 13, 0.68)" : "rgba(15, 23, 42, 0.4)";
  style["--cyoda-wf-chevron"] = chevron(colors.textSecondary);
  return style as CSSProperties;
}

// ── Colour maths (OKLab) ─────────────────────────────────────────────────────

type Triple = [number, number, number];

function toLinear(hex: string): Triple {
  return [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as Triple;
}

function toLab(hex: string): Triple {
  const [r, g, b] = toLinear(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Out-of-gamut colours lose chroma, not lightness: lightness carries contrast. */
function toHex(lightness: number, a: number, b: number): string {
  const L = Math.min(1, Math.max(0, lightness));
  for (let k = 1; ; k -= 0.05) {
    const scale = Math.max(0, k);
    const l = (L + scale * (0.3963377774 * a + 0.2158037573 * b)) ** 3;
    const m = (L - scale * (0.1055613458 * a + 0.0638541728 * b)) ** 3;
    const s = (L - scale * (0.0894841775 * a + 1.291485548 * b)) ** 3;
    const rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
    if (scale > 0 && rgb.some((v) => v < -0.0005 || v > 1.0005)) continue;
    return `#${rgb
      .map((v) => {
        const c = Math.min(1, Math.max(0, v));
        const srgb = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
        return Math.round(srgb * 255).toString(16).padStart(2, "0");
      })
      .join("")
      .toUpperCase()}`;
  }
}

function luminance(hex: string): number {
  const [r, g, b] = toLinear(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two `#RRGGBB` colours. */
export function contrastRatio(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
