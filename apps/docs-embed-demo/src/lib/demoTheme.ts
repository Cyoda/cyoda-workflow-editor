import type { WorkflowThemeBase } from "@cyoda/workflow-react";

/** `?theme=dark` on any demo page. */
export function demoTheme(): WorkflowThemeBase {
  return new URLSearchParams(window.location.search).get("theme") === "dark" ? "dark" : "light";
}
