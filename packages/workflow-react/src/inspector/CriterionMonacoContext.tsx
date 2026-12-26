import { createContext, useContext } from "react";
import type { WorkflowJsonMonacoRuntime } from "@cyoda/workflow-monaco";
import type { WorkflowJsonEditorConfig } from "../components/WorkflowJsonEditor.js";

const CriterionMonacoContext = createContext<Pick<
  WorkflowJsonEditorConfig,
  "monaco" | "editorOptions"
> | null>(null);

export const CriterionMonacoProvider = CriterionMonacoContext.Provider;

/** The Monaco runtime forwarded by WorkflowEditor, or null when none is configured. */
export function useCriterionMonaco(): WorkflowJsonMonacoRuntime | null {
  return useContext(CriterionMonacoContext)?.monaco ?? null;
}

/** A Monaco theme the host chose itself. It wins over ours. */
export function useHostMonacoTheme(): unknown {
  return useContext(CriterionMonacoContext)?.editorOptions?.["theme"];
}
