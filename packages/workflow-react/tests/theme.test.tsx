import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ReactFlowProvider } from "reactflow";
import { parseImportPayload, type WorkflowEditorDocument } from "@cyoda/workflow-core";
import type { WorkflowJsonMonacoRuntime } from "@cyoda/workflow-monaco";
import { resolveTheme } from "@cyoda/workflow-viewer/theme";
import { ConflictBanner, SaveConfirmModal, WorkflowEditor } from "../src/index.js";
import { defineMonacoTheme } from "../src/components/monacoTheme.js";
import { RfStateNode } from "../src/components/RfStateNode.js";
import { VersionBadge } from "../src/toolbar/VersionBadge.js";
import { ThemeProvider } from "../src/style/theme.js";
import { colors } from "../src/style/tokens.js";

afterEach(cleanup);

const noop = () => {};

function fixtureDoc(): WorkflowEditorDocument {
  const { document } = parseImportPayload(
    JSON.stringify({
      importMode: "MERGE",
      workflows: ["one", "two"].map((name) => ({
        version: "1.3",
        name,
        initialState: "start",
        active: true,
        states: { start: { transitions: [] } },
      })),
    }),
  );
  if (!document) throw new Error("fixture parse failed");
  return document;
}

const canvasVar = (el: HTMLElement) => el.style.getPropertyValue("--cyoda-wf-canvas");
const dark = resolveTheme("dark").colors;
const light = resolveTheme("light").colors;

describe("theme prop", () => {
  it("defaults to light", () => {
    render(<WorkflowEditor document={fixtureDoc()} localStorageKey={null} />);
    const root = screen.getByTestId("workflow-editor");
    expect(root.style.colorScheme).toBe("light");
    expect(canvasVar(root)).toBe(light.canvas);
  });

  it("changes after mount without remounting or losing the active workflow", () => {
    const doc = fixtureDoc();
    const { rerender } = render(<WorkflowEditor document={doc} localStorageKey={null} />);
    const root = screen.getByTestId("workflow-editor");
    const canvas = screen.getByTestId("workflow-canvas");
    fireEvent.click(screen.getByTestId("tab-two"));

    rerender(<WorkflowEditor document={doc} localStorageKey={null} theme="dark" />);
    expect(screen.getByTestId("workflow-editor")).toBe(root);
    expect(screen.getByTestId("workflow-canvas")).toBe(canvas);
    expect(root.style.colorScheme).toBe("dark");
    expect(canvasVar(root)).toBe(dark.canvas);
    expect(screen.getByTestId("tab-two").parentElement!.style.border).toContain(colors.selection);

    rerender(
      <WorkflowEditor document={doc} localStorageKey={null} theme={{ base: "dark", colors: { canvas: "#010203" } }} />,
    );
    expect(canvasVar(root)).toBe("#010203");
  });

  it("reaches the parts hosts render themselves, and portals", () => {
    render(
      <SaveConfirmModal
        document={fixtureDoc()}
        mode="MERGE"
        requiresExplicitConfirm={false}
        warningCount={0}
        onConfirm={noop}
        onCancel={noop}
        theme="dark"
      />,
    );
    expect(canvasVar(screen.getByTestId("modal-backdrop"))).toBe(dark.canvas);
    render(<ConflictBanner onReload={noop} onForceOverwrite={noop} theme="dark" />);
    expect(canvasVar(screen.getByTestId("conflict-banner"))).toBe(dark.canvas);
    render(
      <ThemeProvider theme="dark">
        <VersionBadge version="v0.8" supportedVersions={["0.7", "0.8"]} />
      </ThemeProvider>,
    );
    fireEvent.click(screen.getByTestId("version-badge"));
    expect(canvasVar(screen.getByTestId("version-dropdown"))).toBe(dark.canvas);
  });
});

describe("states with an issue", () => {
  const renderNode = (data: { hasError: boolean; hasWarning: boolean }, selected: boolean) => {
    render(
      <ReactFlowProvider>
        <RfStateNode
          id="s"
          type="stateNode"
          data={{
            ...data,
            node: { kind: "state", id: "s", workflow: "wf", stateCode: "s", role: "terminal", hasDisabledOutgoing: false },
          }}
          selected={selected}
          dragging={false}
          zIndex={0}
          isConnectable
          xPos={0}
          yPos={0}
        />
      </ReactFlowProvider>,
    );
    return screen.getByTestId("rf-state-s");
  };

  it("say so with an icon and in the accessible name", () => {
    const node = renderNode({ hasError: true, hasWarning: true }, false);
    expect(screen.getByTestId("rf-state-s-issue").title).toBe("Has errors");
    expect(node.getAttribute("aria-label")).toBe("TERMINAL state: s, Has errors");
  });

  it("still show that they are selected", () => {
    const selected = renderNode({ hasError: false, hasWarning: true }, true);
    expect(selected.innerHTML).toContain(`0 0 0 2px ${colors.selection}`);
    expect(selected.innerHTML).toContain(`solid ${colors.warning}`);
    cleanup();
    expect(renderNode({ hasError: false, hasWarning: true }, false).innerHTML).not.toContain(colors.selection);
  });

  it("have no icon without one", () => {
    renderNode({ hasError: false, hasWarning: false }, true);
    expect(screen.queryByTestId("rf-state-s-issue")).toBeNull();
  });
});

describe("Monaco theme", () => {
  const runtime = () => {
    const defineTheme = vi.fn();
    return { defineTheme, monaco: { editor: { defineTheme } } as unknown as WorkflowJsonMonacoRuntime };
  };

  it("keeps Monaco's own light theme", () => {
    const { monaco, defineTheme } = runtime();
    expect(defineMonacoTheme(monaco, resolveTheme("light"))).toBe("vs");
    expect(defineTheme).not.toHaveBeenCalled();
  });

  it("defines one theme per palette, in hex", () => {
    const { monaco, defineTheme } = runtime();
    const name = defineMonacoTheme(monaco, resolveTheme("dark"));
    const custom = defineMonacoTheme(monaco, resolveTheme({ base: "dark", colors: { surface: "#101010" } }));
    expect(custom).not.toBe(name);
    // Monaco rejects any other name.
    expect(name).toMatch(/^[a-z0-9-]+$/);
    const data = defineTheme.mock.calls[0]![1];
    expect(data.base).toBe("vs-dark");
    for (const value of Object.values(data.colors)) expect(value).toMatch(/^#[0-9A-F]{6}$/);
  });

  it("falls back to a built-in theme on a runtime without defineTheme", () => {
    const monaco = { editor: {} } as unknown as WorkflowJsonMonacoRuntime;
    expect(defineMonacoTheme(monaco, resolveTheme("dark"))).toBe("vs-dark");
  });
});
