import { createContext, useContext, useMemo, type CSSProperties, type ReactNode } from "react";
import {
  resolveTheme,
  themeStyle,
  themeVars,
  type ResolvedTheme,
  type WorkflowTheme,
} from "@cyoda/workflow-viewer/theme";

interface ThemeContextValue {
  theme: ResolvedTheme;
  /** Spread on every root: the editor, dialogs, and anything portalled. */
  rootStyle: CSSProperties;
}

function contextValue(theme: WorkflowTheme | undefined): ThemeContextValue {
  const resolved = resolveTheme(theme);
  return { theme: resolved, rootStyle: themeStyle(resolved) };
}

const ThemeContext = createContext<ThemeContextValue>(contextValue("light"));

/** Without a `theme`, keeps the surrounding one (light outside any provider). */
export function ThemeProvider({ theme, children }: { theme?: WorkflowTheme; children: ReactNode }) {
  const outer = useContext(ThemeContext);
  const key = JSON.stringify(theme);
  // Keyed by content, so that a host may pass the object inline.
  const own = useMemo(() => (theme === undefined ? null : contextValue(theme)), [key]);
  return <ThemeContext.Provider value={own ?? outer}>{children}</ThemeContext.Provider>;
}

export const useTheme = (): ThemeContextValue => useContext(ThemeContext);

/** Marks a root for the rules in `ThemeRules`. */
export const themeRootProps = { "data-cyoda-wf": "" };

/**
 * What inline styles cannot express. `:where()` keeps the general rules at zero
 * specificity, so they beat the browser's defaults but never a host's CSS.
 */
const RULES = `
:where([data-cyoda-wf]) :where(button, input, select, textarea):where(:not(:disabled)) { color: ${themeVars.controlText}; }
:where([data-cyoda-wf]) ::placeholder { color: ${themeVars.placeholder}; opacity: 1; }
:where([data-cyoda-wf]) :where(:focus-visible) { outline: 2px solid ${themeVars.focus}; outline-offset: 2px; }
[data-cyoda-wf] .react-flow__node.selectable:focus-visible { outline: 2px solid ${themeVars.focus}; outline-offset: 4px; border-radius: 8px; }
[data-cyoda-wf] .react-flow__node.selectable:focus-visible:has([data-marked]) { outline-offset: 7px; }
[data-cyoda-wf] .react-flow__minimap-mask { vector-effect: non-scaling-stroke; }
[data-cyoda-wf] .react-flow__attribution { background: ${themeVars.attributionBg}; }
[data-cyoda-wf] .react-flow__attribution a { color: ${themeVars.attributionText}; }
`;

export function ThemeRules() {
  return <style>{RULES}</style>;
}
