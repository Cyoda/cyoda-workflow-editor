import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  resolveTheme,
  themeStyle,
  themeVars,
  workflowPalette,
  type ResolvedColors,
  type ThemeRole,
} from "../src/theme/index.js";

const light = resolveTheme("light").colors;
const dark = resolveTheme("dark").colors;

/** Text role, background role. */
const TEXT: Array<[ThemeRole, ThemeRole]> = [
  ...(["canvas", "surface", "surfaceMuted", "raised", "hover"] as const).flatMap(
    (bg): Array<[ThemeRole, ThemeRole]> => [["text", bg], ["textMuted", bg], ["textSecondary", bg]],
  ),
  ["textTertiary", "surface"], ["textTertiary", "surfaceMuted"], ["textTertiary", "raised"], ["textTertiary", "noteBg"],
  ["accent", "surface"], ["info", "surfaceMuted"], ["info", "infoBg"], ["info", "infoBgStrong"],
  ["onAccent", "accent"], ["onSave", "save"], ["onAccent", "segment"], ["onPill", "pill"],
  ["onDanger", "danger"], ["onInfo", "info"],
  ["dangerText", "surface"], ["dangerText", "raised"], ["dangerText", "dangerBg"], ["dangerText", "surfaceMuted"],
  ["dangerTextStrong", "dangerBg"], ["dangerText", "noteBg"],
  ["warningText", "surface"], ["warningText", "surfaceMuted"], ["warningText", "warningBg"], ["warningTextStrong", "warningBg"],
  ["cautionText", "cautionBg"], ["text", "warningBg"], ["textMuted", "warningBg"], ["text", "dangerBg"], ["text", "infoBg"],
  ["chipGreenText", "chipGreenBg"], ["chipOrangeText", "cautionBg"], ["chipPurpleText", "chipPurpleBg"], ["chipSkyText", "infoBg"],
  ["nodeDefaultMeta", "nodeDefaultFill"], ["nodeDefaultTitle", "nodeDefaultFill"], ["nodeDefaultTitle", "canvas"],
  ["nodeInitialMeta", "nodeInitialFill"], ["nodeInitialTitle", "nodeInitialFill"], ["nodeInitialTitle", "canvas"],
  ["nodeTerminalMeta", "nodeTerminalFill"], ["nodeTerminalTitle", "nodeTerminalFill"], ["nodeTerminalTitle", "canvas"],
  ["textMuted", "badgeManualFill"], ["textMuted", "badgeProcessorFill"], ["textMuted", "badgeCriterionFill"],
  ["codeKey", "surface"], ["codeString", "surface"], ["codeNumber", "surface"], ["codeKeyword", "surface"],
];

const failing = (colors: ResolvedColors, pairs: Array<[ThemeRole, ThemeRole]>, min: number) =>
  pairs
    .map(([fg, bg]) => ({ pair: `${fg} on ${bg}`, ratio: contrastRatio(colors[fg], colors[bg]) }))
    .filter(({ ratio }) => ratio < min)
    .map(({ pair, ratio }) => `${pair}: ${ratio.toFixed(2)}`);

describe("built-in themes", () => {
  it("text meets WCAG AA in both", () => {
    expect(failing(light, TEXT, 4.5)).toEqual([]);
    expect(failing(dark, TEXT, 4.5)).toEqual([]);
  });

  it("dark states, transitions and controls reach 3:1", () => {
    const onCanvas = (Object.keys(dark) as ThemeRole[]).filter((r) => /^(state|edge)|^(marker|selection|focus)$/.test(r));
    const pairs: Array<[ThemeRole, ThemeRole]> = [
      ...onCanvas.map((r): [ThemeRole, ThemeRole] => [r, "canvas"]),
      ["border", "surface"], ["border", "surfaceMuted"], ["border", "raised"], ["dangerBorder", "surface"], ["dangerBorder", "raised"],
      ["edgeDisabled", "surface"], ["edgeManual", "surface"],
    ];
    expect(failing(dark, pairs, 3)).toEqual([]);
  });

  it("light keeps the published palette", () => {
    expect(light.stateDefault).toBe(workflowPalette.node.default.border);
    expect(light.nodeTerminalFill).toBe(workflowPalette.node.terminal.fill);
    expect(light.edgeManual).toBe(workflowPalette.edge.manual);
    expect(light.badgeCriterionBorder).toBe(workflowPalette.badge.criterion.border);
  });

  it("is light by default", () => {
    expect(resolveTheme()).toEqual(resolveTheme("light"));
    expect(resolveTheme({})).toEqual(resolveTheme("light"));
  });
});

describe("overrides", () => {
  it("replaces a token and the roles that follow it, and nothing else", () => {
    const { colors, customised } = resolveTheme({ base: "dark", colors: { accent: "#0a8" } });
    expect(customised).toBe(true);
    expect(colors.accent).toBe("#00AA88");
    expect(colors.save).toBe("#00AA88");
    const changed = (Object.keys(dark) as ThemeRole[]).filter((r) => colors[r] !== dark[r]);
    expect(changed.sort()).toEqual(["accent", "focus", "save", "segment"]);
  });

  it("picks readable text for an overridden fill, unless the host sets it", () => {
    expect(resolveTheme({ base: "dark", colors: { accent: "#1E3A8A" } }).colors.onAccent).toBe("#FFFFFF");
    expect(resolveTheme({ colors: { accent: "#FDE047" } }).colors.onAccent).toBe("#111820");
    expect(resolveTheme({ colors: { accent: "#FDE047", onAccent: "#000000" } }).colors.onAccent).toBe("#000000");
  });

  it("keeps text on tints readable for any hue", () => {
    const pairs = TEXT.filter(([fg, bg]) => /^(node|danger|warning|chip)/.test(fg) && bg !== "canvas" && !/surface|raised|note/.test(bg));
    for (const base of ["light", "dark"] as const) {
      for (const c of ["#FF0000", "#FFD400", "#00C853", "#00B8D4", "#2962FF", "#D500F9", "#808080"]) {
        const { colors } = resolveTheme({
          base,
          colors: { stateDefault: c, stateInitial: c, stateTerminal: c, danger: c, warning: c, edgeManual: c },
        });
        expect(failing(colors, pairs, 4.5), `${base} ${c}`).toEqual([]);
      }
    }
  });

  it("moves menus and hover fills with the surface", () => {
    const { colors } = resolveTheme({ base: "dark", colors: { surface: "#101010" } });
    expect(contrastRatio(colors.raised, "#000000")).toBeGreaterThan(contrastRatio("#101010", "#000000"));
    expect(contrastRatio(colors.raised, "#000000")).toBeLessThan(contrastRatio(dark.raised, "#000000"));
  });

  it("ignores values that are not hex, and internal roles", () => {
    const theme = { colors: { accent: "red", surface: "url(x)", raised: "#000000" } } as never;
    expect(resolveTheme(theme)).toEqual(resolveTheme("light"));
  });
});

describe("CSS variables", () => {
  it("every variable a component can read is set by the root", () => {
    const style = themeStyle(resolveTheme("dark")) as Record<string, string>;
    for (const [role, value] of Object.entries(themeVars)) {
      const name = /^var\((--[\w-]+), #/.exec(value)?.[1];
      expect(name, role).toBeDefined();
      expect(style[name!], role).toMatch(/^#[0-9A-F]{6}([0-9A-F]{2})?$/);
    }
    expect(style["colorScheme"]).toBe("dark");
  });

  it("light variables equal the fallbacks", () => {
    const style = themeStyle(resolveTheme("light")) as Record<string, string>;
    for (const value of Object.values(themeVars)) {
      const [, name, fallback] = /^var\((--[\w-]+), (#\w+)\)$/.exec(value)!;
      expect(style[name!]).toBe(fallback);
    }
  });
});
