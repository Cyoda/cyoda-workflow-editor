import { shadowColor } from "@cyoda/workflow-viewer/theme";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { themeRootProps, useTheme } from "../style/theme.js";
import { colors, radii } from "../style/tokens.js";

export interface VersionBadgeProps {
  version: string;
  supportedVersions: readonly string[];
  readOnly?: boolean;
  onVersionChange?: (version: string) => void;
}

export function VersionBadge({
  version,
  supportedVersions,
  readOnly = false,
  onVersionChange,
}: VersionBadgeProps) {
  const { rootStyle } = useTheme();
  const [open, setOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; right: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on outside click, accounting for portal rendering
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !buttonRef.current?.contains(target) &&
        !dropdownRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const handleToggle = () => {
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPos({
        top: rect.bottom,
        right: window.innerWidth - rect.right,
      });
    }
    setOpen((o) => !o);
  };

  // No dialect to switch to — degrade to the plain badge. Distinct from the
  // readOnly prop (viewer mode): this is driven purely by how many dialects
  // SUPPORTED_CYODA_VERSIONS currently lists. See WorkflowEditor.tsx for the
  // matching dormant note on the switch machinery this badge would otherwise
  // trigger (handleVersionChange / pendingVersionSwitch / VersionSwitchModal).
  const noSwitchAvailable = supportedVersions.length === 1;

  // hooks must precede early return (React rules of hooks)
  if (readOnly || noSwitchAvailable) {
    return (
      <div
        data-testid="version-badge"
        style={{
          padding: "3px 9px",
          background: colors.hover,
          color: colors.textMuted,
          border: `1px solid ${colors.divider}`,
          borderRadius: radii.sm,
          fontSize: 12,
          fontWeight: 600,
          whiteSpace: "nowrap",
        }}
      >
        {version}
      </div>
    );
  }

  const dropdown = open && dropdownPos ? createPortal(
    <div
      ref={dropdownRef}
      {...themeRootProps}
      data-testid="version-dropdown"
      style={{
        ...rootStyle,
        position: "fixed",
        top: dropdownPos.top,
        right: dropdownPos.right,
        background: colors.raised,
        border: `1px solid ${colors.divider}`,
        borderRadius: "0 0 6px 6px",
        boxShadow: `0 4px 12px ${shadowColor(0.1)}`,
        minWidth: 200,
        fontSize: 13,
        overflow: "hidden",
        zIndex: 9999,
      }}
    >
      <div
        style={{
          padding: "6px 10px 4px",
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: colors.textTertiary,
          borderBottom: `1px solid ${colors.hover}`,
        }}
      >
        Dialect version — applies to all workflows
      </div>
      {[...supportedVersions].reverse().map((v) => {
        // version prop may carry a "v" prefix (e.g. "v0.8"); supportedVersions entries never do.
        const isCurrent = v === version.replace(/^v/, "");
        return (
          <button
            key={v}
            type="button"
            data-testid={`version-option-${v}`}
            onClick={() => {
              setOpen(false);
              if (!isCurrent) onVersionChange?.(v);
            }}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "8px 12px",
              background: isCurrent ? colors.infoBg : colors.raised,
              color: isCurrent ? colors.info : colors.textMuted,
              border: "none",
              cursor: isCurrent ? "default" : "pointer",
              fontSize: 13,
              textAlign: "left",
            }}
          >
            <span>
              {v}{" "}
              <span style={{ fontSize: 11, color: isCurrent ? colors.info : colors.textTertiary }}>
                cyoda-go {v}.x
              </span>
            </span>
            {isCurrent && (
              <span
                style={{
                  fontSize: 11,
                  background: colors.info,
                  color: colors.onInfo,
                  padding: "1px 6px",
                  borderRadius: 3,
                  fontWeight: 600,
                }}
              >
                current
              </span>
            )}
          </button>
        );
      })}
    </div>,
    document.body,
  ) : null;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        data-testid="version-badge"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          padding: "3px 9px",
          background: open ? colors.infoBgStrong : colors.infoBg,
          color: colors.info,
          border: `1px solid ${open ? colors.infoBorder : colors.infoBorderSoft}`,
          borderRadius: open ? "4px 4px 0 0" : radii.sm,
          fontSize: 12,
          fontWeight: 600,
          cursor: "pointer",
          whiteSpace: "nowrap",
        }}
      >
        {version}
        <span style={{ fontSize: 10, opacity: 0.7 }}>{open ? "▴" : "▾"}</span>
      </button>
      {dropdown}
    </>
  );
}
