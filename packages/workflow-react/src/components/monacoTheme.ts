import { useEffect } from "react";
import type { WorkflowJsonMonacoRuntime } from "@cyoda/workflow-monaco";
import type { ResolvedTheme } from "@cyoda/workflow-viewer/theme";

/**
 * Defines the Monaco theme that matches ours and returns its name. Plain light
 * stays Monaco's own `vs`. The name contains the colours it is made of, so two
 * palettes never overwrite each other's definition.
 */
export function defineMonacoTheme(
  monaco: WorkflowJsonMonacoRuntime,
  { base, colors: c, customised }: ResolvedTheme,
): string {
  const builtIn = base === "dark" ? "vs-dark" : "vs";
  if ((base === "light" && !customised) || !monaco.editor.defineTheme) return builtIn;

  const token = (name: string, color: string) => ({ token: name, foreground: color.slice(1) });
  const rules = [
    token("string.key.json", c.codeKey),
    token("string.value.json", c.codeString),
    token("number.json", c.codeNumber),
    token("keyword.json", c.codeKeyword),
    token("delimiter", c.textMuted),
  ];
  const colors: Record<string, string> = {
    "editor.background": c.surface,
    "editorGutter.background": c.surface,
    "editor.foreground": c.text,
    "editorCursor.foreground": c.text,
    "editorLineNumber.foreground": c.lineNumber,
    "editorLineNumber.activeForeground": c.text,
    "editor.lineHighlightBorder": c.divider,
    "editorIndentGuide.background1": c.divider,
    "editorWidget.background": c.raised,
    "editorWidget.border": c.divider,
    "editorHoverWidget.background": c.raised,
    "editorSuggestWidget.background": c.raised,
    focusBorder: c.focus,
  };
  for (let i = 1; i <= 6; i++) colors[`editorBracketHighlight.foreground${i}`] = c.textMuted;

  const used = [...new Set([...rules.map((r) => r.foreground), ...Object.values(colors)])];
  const name = `cyoda-${base}-${hash(used.join())}`;
  monaco.editor.defineTheme(name, { base: builtIn, inherit: true, rules, colors });
  return name;
}

/** Follows a theme change after mount. Monaco's theme is global to the page. */
export function useMonacoTheme(
  monaco: WorkflowJsonMonacoRuntime | null | undefined,
  theme: ResolvedTheme,
  hostTheme: unknown,
): void {
  useEffect(() => {
    if (!monaco || hostTheme) return;
    monaco.editor.setTheme?.(defineMonacoTheme(monaco, theme));
  }, [monaco, theme, hostTheme]);
}

function hash(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
