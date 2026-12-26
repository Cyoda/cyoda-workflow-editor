/** In a locked mode nothing may look like it edits the workflow. */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { parseImportPayload, type WorkflowEditorDocument } from "@cyoda/workflow-core";
import { WorkflowEditor } from "../src/index.js";
import { Inspector } from "../src/inspector/Inspector.js";
import type { Selection } from "../src/state/types.js";

afterEach(cleanup);

const noop = () => {};

function fixtureDoc(): WorkflowEditorDocument {
  const processor = (name: string) => ({
    type: "externalized",
    name,
    executionMode: "SYNC",
    config: { calculationNodesTags: "t" },
  });
  const { document } = parseImportPayload(
    JSON.stringify({
      importMode: "MERGE",
      workflows: [
        {
          version: "1.3",
          name: "wf",
          initialState: "start",
          active: true,
          states: {
            start: {
              transitions: [
                { name: "go", next: "end", manual: false, disabled: false, processors: [processor("a"), processor("b")] },
              ],
            },
            end: { transitions: [] },
          },
        },
      ],
    }),
  );
  if (!document) throw new Error("fixture parse failed");
  return document;
}

function buttons(readOnly: boolean, selection: (doc: WorkflowEditorDocument) => Selection): string[] {
  const doc = fixtureDoc();
  render(
    <Inspector
      document={doc}
      selection={selection(doc)}
      issues={[]}
      readOnly={readOnly}
      onDispatch={noop}
      onSelectionChange={noop}
      onRequestDeleteState={noop}
    />,
  );
  return within(screen.getByTestId("inspector"))
    .queryAllByRole("button")
    .map((b) => b.textContent!.trim());
}

const state = (doc: WorkflowEditorDocument): Selection => ({
  kind: "state",
  workflow: "wf",
  stateCode: "end",
  nodeId: Object.entries(doc.meta.ids.states).find(([, p]) => p.state === "end")![0],
});
const transition = (doc: WorkflowEditorDocument): Selection => ({
  kind: "transition",
  transitionUuid: Object.keys(doc.meta.ids.transitions)[0]!,
});
const EDITS = /delete|move|remove|duplicate|^edit|add|set as|format/i;

describe("inspector", () => {
  it("has no editing buttons when locked", () => {
    for (const selection of [state, transition]) {
      expect(buttons(true, selection).filter((b) => EDITS.test(b))).toEqual([]);
      cleanup();
      expect(buttons(false, selection).filter((b) => EDITS.test(b)).length).toBeGreaterThan(1);
      cleanup();
    }
  });

  it("shows a locked text field as locked", () => {
    buttons(true, state);
    const locked = screen.getByTestId("inspector-state-name").style.background;
    cleanup();
    buttons(false, state);
    expect(screen.getByTestId("inspector-state-name").style.background).not.toBe(locked);
  });

  it("dims a move button that has nowhere to go", () => {
    buttons(false, transition);
    expect(screen.getByTestId("processor-move-up-0").style.opacity).toBe("0.5");
    expect(screen.getByTestId("processor-move-down-0").style.opacity).toBe("");
  });
});

describe("help", () => {
  const help = (mode: "editor" | "inspect" | "viewer", onSave?: () => void) => {
    render(<WorkflowEditor document={fixtureDoc()} mode={mode} onSave={onSave} localStorageKey={null} />);
    fireEvent.click(screen.getByTestId("canvas-help"));
    return screen.getByRole("dialog").textContent!;
  };
  const editing = ["Add a new state", "Undo", "Redo", "Save", "Delete the selected", "Double-click", "Drag from the edge", "edit its details"];

  it("lists only what the mode allows", () => {
    const all = help("editor", noop);
    expect(editing.filter((t) => !all.includes(t))).toEqual([]);
    cleanup();
    for (const mode of ["inspect", "viewer"] as const) {
      const text = help(mode, noop);
      expect(editing.filter((t) => text.includes(t)), mode).toEqual([]);
      expect(text.includes("Auto-arrange")).toBe(mode === "inspect");
      expect(text).toContain("see its details");
      cleanup();
    }
  });

  it("leaves out Save when the host does not handle it", () => {
    expect(help("editor")).not.toContain("Save");
  });

  it("dims the disabled Save button", () => {
    render(<WorkflowEditor document={fixtureDoc()} mode="inspect" onSave={noop} localStorageKey={null} />);
    expect(screen.getByTestId("toolbar-save").style.opacity).toBe("0.5");
  });
});
