import { useMessages } from "../i18n/context.js";
import type { WorkflowTheme } from "@cyoda/workflow-viewer/theme";
import { ThemeProvider, themeRootProps, ThemeRules, useTheme } from "../style/theme.js";
import { colors, radii } from "../style/tokens.js";

export interface ConflictBannerProps {
  onReload: () => void;
  onForceOverwrite: () => void;
  /** Match the editor's `theme`: hosts render this outside the editor. Default: `"light"`. */
  theme?: WorkflowTheme;
}

/**
 * 409-conflict banner per spec §17.4. Non-dismissable; the user must pick
 * Reload (discard local) or Force overwrite (resend without the token).
 */
export function ConflictBanner({ theme, ...props }: ConflictBannerProps) {
  return (
    <ThemeProvider theme={theme}>
      <Banner {...props} />
    </ThemeProvider>
  );
}

function Banner({ onReload, onForceOverwrite }: Omit<ConflictBannerProps, "theme">) {
  const messages = useMessages();
  const { rootStyle } = useTheme();
  return (
    <div
      {...themeRootProps}
      style={{
        ...rootStyle,
        padding: "10px 14px",
        background: colors.warningBg,
        borderBottom: `1px solid ${colors.warning}`,
        color: colors.warningText,
        fontSize: 13,
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
      role="alert"
      data-testid="conflict-banner"
    >
      <ThemeRules />
      <span style={{ flex: 1 }}>{messages.conflict.message}</span>
      <button
        type="button"
        onClick={onReload}
        style={btn}
        data-testid="conflict-reload"
      >
        {messages.conflict.reload}
      </button>
      <button
        type="button"
        onClick={onForceOverwrite}
        style={{ ...btn, background: colors.danger, color: colors.onDanger, borderColor: colors.danger }}
        data-testid="conflict-force"
      >
        {messages.conflict.forceOverwrite}
      </button>
    </div>
  );
}

const btn = {
  padding: "4px 10px",
  background: colors.surface,
  border: `1px solid ${colors.border}`,
  borderRadius: radii.sm,
  fontSize: 12,
  cursor: "pointer",
};
